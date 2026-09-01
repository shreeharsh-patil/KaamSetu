import { Types, type PipelineStage } from 'mongoose';
import {
  UserRole,
  UserStatus,
  WorkerAvailability,
  WorkerVerificationStatus,
  type IDirectoryWorker,
} from '@kaamsetu/types';
import type { ListDirectoryWorkersQueryDto } from '@kaamsetu/validation';
import { WorkerProfileModel, type IWorkerProfileDocument } from './worker-profile.model.js';
import { UserModel } from '../users/user.model.js';
import { ServiceCategoryModel } from '../service-categories/service-category.model.js';
import { SkillModel } from '../skills/skill.model.js';

const DEFAULT_RADIUS_KM = 25;
const DEFAULT_LIMIT = 20;

const EARTH_RADIUS_M = 6_378_100;
/** Grid cells per degree: 0.01 degrees is about 1 km. */
const GRID_PER_DEGREE = 100;
/** Wider than half a cell diagonal, so the exact-point prefilter never decides a result. */
const PREFILTER_MARGIN_KM = 2;

type Sort = NonNullable<ListDirectoryWorkersQueryDto['sort']>;

type DirectoryRow = IWorkerProfileDocument & {
  user: Array<{ profilePhotoUrl?: string | null }>;
  distanceMeters?: number;
};

export interface DirectoryPage {
  workers: IDirectoryWorker[];
  total: number;
  page: number;
  hasMore: boolean;
}

const SORTS: Record<Exclude<Sort, 'nearest'>, Record<string, 1 | -1>> = {
  rating: { 'rating.average': -1, 'rating.count': -1, 'stats.completedJobs': -1, _id: 1 },
  jobs: { 'stats.completedJobs': -1, 'rating.average': -1, _id: 1 },
  // Workers without an hourly rate go last rather than counting as cheapest.
  rate: { rateMissing: 1, 'pricing.hourlyRate': 1, 'rating.average': -1, _id: 1 },
};

/** The centre of the grid cell a stored coordinate falls in, in radians. */
function snappedRadians(index: 0 | 1) {
  const exact = { $arrayElemAt: ['$serviceLocation.coordinates', index] };
  const cell = { $floor: { $multiply: [exact, GRID_PER_DEGREE] } };
  return { $degreesToRadians: { $divide: [{ $add: [cell, 0.5] }, GRID_PER_DEGREE] } };
}

/**
 * Metres from the caller to the worker's grid cell (haversine). Distance, radius
 * and "nearest" all use this, so repeated queries from chosen points can only
 * ever locate the cell, not the worker.
 */
function distanceToCell([lng, lat]: [number, number]) {
  const callerLat = (lat * Math.PI) / 180;
  const callerLng = (lng * Math.PI) / 180;
  const cellLat = snappedRadians(1);
  const halfSinSquared = (a: object, b: number) => ({
    $pow: [{ $sin: { $divide: [{ $subtract: [a, b] }, 2] } }, 2],
  });

  const h = {
    $add: [
      halfSinSquared(cellLat, callerLat),
      {
        $multiply: [
          Math.cos(callerLat),
          { $cos: cellLat },
          halfSinSquared(snappedRadians(0), callerLng),
        ],
      },
    ],
  };
  return { $multiply: [2 * EARTH_RADIUS_M, { $asin: { $sqrt: h } }] };
}

/** Only onboarded workers with a live, active worker account are ever listed. */
const LISTED_PROFILE = { deletedAt: null, onboardingComplete: true };

const ACTIVE_ACCOUNT: PipelineStage[] = [
  {
    $lookup: {
      from: UserModel.collection.name,
      localField: 'userId',
      foreignField: '_id',
      as: 'user',
    },
  },
  {
    $match: {
      'user.status': UserStatus.ACTIVE,
      'user.role': UserRole.WORKER,
      'user.deletedAt': null,
    },
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export class WorkerDirectoryService {
  async search(query: ListDirectoryWorkersQueryDto): Promise<DirectoryPage> {
    const page = query.page ?? 1;
    const limit = query.limit ?? DEFAULT_LIMIT;
    const empty: DirectoryPage = { workers: [], total: 0, page, hasMore: false };

    const match: Record<string, unknown> = { ...LISTED_PROFILE };

    if (query.category) {
      const category = await ServiceCategoryModel.findOne(
        { slug: query.category.toLowerCase(), active: true, deletedAt: null },
        { _id: 1 }
      )
        .lean()
        .exec();
      if (!category) return empty;
      match['primaryCategoryId'] = category._id;
    }

    if (query.q) {
      match['$or'] = await this.textConditions(query.q);
    }
    if (query.availableNow) match['availabilityStatus'] = WorkerAvailability.AVAILABLE;
    if (query.verifiedOnly) match['verificationStatus'] = WorkerVerificationStatus.VERIFIED;
    if (query.minRating) {
      match['rating.average'] = { $gte: query.minRating };
    }

    const near =
      query.lat !== undefined && query.lng !== undefined
        ? ([query.lng, query.lat] as [number, number])
        : null;
    // "nearest" means nothing without a position, so it falls back to rating.
    let sort: Sort = query.sort ?? (near ? 'nearest' : 'rating');
    if (sort === 'nearest' && !near) sort = 'rating';

    const radiusKm = query.radiusKm ?? DEFAULT_RADIUS_KM;
    const source: PipelineStage[] = near
      ? [
          {
            $match: {
              ...match,
              serviceLocation: {
                $geoWithin: {
                  $centerSphere: [
                    near,
                    ((radiusKm + PREFILTER_MARGIN_KM) * 1000) / EARTH_RADIUS_M,
                  ],
                },
              },
            },
          },
          { $addFields: { distanceMeters: distanceToCell(near) } },
          { $match: { distanceMeters: { $lte: radiusKm * 1000 } } },
        ]
      : [{ $match: match }];

    const ordering: PipelineStage.FacetPipelineStage[] =
      sort === 'nearest'
        ? [{ $sort: { distanceMeters: 1, _id: 1 } }]
        : [
            {
              $addFields: {
                rateMissing: { $cond: [{ $gt: ['$pricing.hourlyRate', null] }, 0, 1] },
              },
            },
            { $sort: SORTS[sort] },
          ];

    const [result] = await WorkerProfileModel.aggregate<{
      rows: DirectoryRow[];
      total: Array<{ count: number }>;
    }>([
      ...source,
      ...ACTIVE_ACCOUNT,
      {
        $facet: {
          rows: [...ordering, { $skip: (page - 1) * limit }, { $limit: limit }],
          total: [{ $count: 'count' }],
        },
      },
    ]).exec();

    const total = result?.total[0]?.count ?? 0;
    return {
      workers: await this.toDirectoryWorkers(result?.rows ?? []),
      total,
      page,
      hasMore: page * limit < total,
    };
  }

  /** Listable workers among the given profile ids, in the order given. */
  async findByIds(profileIds: string[]): Promise<IDirectoryWorker[]> {
    const ids = profileIds.filter((id) => Types.ObjectId.isValid(id));
    if (ids.length === 0) return [];

    const rows = await WorkerProfileModel.aggregate<DirectoryRow>([
      { $match: { ...LISTED_PROFILE, _id: { $in: ids.map((id) => new Types.ObjectId(id)) } } },
      ...ACTIVE_ACCOUNT,
    ]).exec();

    const byId = new Map((await this.toDirectoryWorkers(rows)).map((w) => [w.id, w]));
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  /** Name, skill name or trade name. */
  private async textConditions(q: string): Promise<Record<string, unknown>[]> {
    const pattern = new RegExp(escapeRegex(q), 'i');
    const live = { name: pattern, active: true, deletedAt: null };
    const [skills, categories] = await Promise.all([
      SkillModel.find(live, { _id: 1 }).lean().exec(),
      ServiceCategoryModel.find(live, { _id: 1 }).lean().exec(),
    ]);

    return [
      { displayName: pattern },
      { 'skills.skillId': { $in: skills.map((s) => s._id) } },
      { primaryCategoryId: { $in: categories.map((c) => c._id) } },
    ];
  }

  /** Builds the public shape field by field so nothing private can slip through. */
  private async toDirectoryWorkers(rows: DirectoryRow[]): Promise<IDirectoryWorker[]> {
    const [categories, skills] = await Promise.all([
      ServiceCategoryModel.find(
        { _id: { $in: rows.flatMap((r) => r.primaryCategoryId ?? []) }, deletedAt: null },
        { name: 1, slug: 1 }
      )
        .lean()
        .exec(),
      SkillModel.find(
        { _id: { $in: rows.flatMap((r) => (r.skills ?? []).map((s) => s.skillId)) }, deletedAt: null },
        { name: 1 }
      )
        .lean()
        .exec(),
    ]);
    const categoryById = new Map(categories.map((c) => [c._id.toString(), c]));
    const skillNameById = new Map(skills.map((s) => [s._id.toString(), s.name]));

    return rows.map((row) => {
      const category = row.primaryCategoryId
        ? categoryById.get(row.primaryCategoryId.toString())
        : undefined;

      return {
        id: row._id.toString(),
        displayName: row.displayName,
        bio: row.bio ?? null,
        profilePhotoUrl: row.user[0]?.profilePhotoUrl ?? null,
        category: category
          ? { id: category._id.toString(), name: category.name, slug: category.slug }
          : null,
        skills: (row.skills ?? []).flatMap((s) => skillNameById.get(s.skillId.toString()) ?? []),
        languages: row.languages ?? [],
        city: row.serviceArea?.city ?? null,
        // Whole kilometres, never "0": the underlying point is only a grid cell.
        distanceKm:
          row.distanceMeters === undefined
            ? null
            : Math.max(1, Math.round(row.distanceMeters / 1000)),
        hourlyRate: row.pricing?.hourlyRate ?? null,
        rateNote: row.pricing?.customRateDescription ?? null,
        rating: { average: row.rating?.average ?? 0, count: row.rating?.count ?? 0 },
        completedJobs: row.stats?.completedJobs ?? 0,
        availabilityStatus: row.availabilityStatus,
        isVerified: row.verificationStatus === WorkerVerificationStatus.VERIFIED,
      };
    });
  }
}

export const workerDirectoryService = new WorkerDirectoryService();
