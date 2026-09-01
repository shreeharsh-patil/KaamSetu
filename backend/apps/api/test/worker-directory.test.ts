import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { Types } from 'mongoose';
import { app } from '../src/app.js';
import { connectMongoDB, disconnectMongoDB } from '../src/database/mongodb.js';
import { createSignedInUser } from './directory-helpers.js';
import { UserModel } from '../src/modules/users/user.model.js';
import { SessionModel } from '../src/modules/sessions/session.model.js';
import { WorkerProfileModel } from '../src/modules/worker-profiles/worker-profile.model.js';
import { CustomerProfileModel } from '../src/modules/customer-profiles/customer-profile.model.js';
import { ServiceCategoryModel } from '../src/modules/service-categories/service-category.model.js';
import { SkillModel } from '../src/modules/skills/skill.model.js';
import { JobModel } from '../src/modules/jobs/job.model.js';
import { JobEventModel } from '../src/modules/job-events/job-event.model.js';
import { TransactionModel } from '../src/modules/transactions/transaction.model.js';
import { priceGuideService } from '../src/modules/service-categories/price-guide.service.js';
import { jobService } from '../src/modules/jobs/job.service.js';
import {
  UserRole,
  UserStatus,
  JobStatus,
  JobUrgency,
  WorkerAvailability,
  WorkerVerificationStatus,
} from '@kaamsetu/types';

const TEST_MONGODB_URI =
  process.env['MONGODB_URI'] || 'mongodb://localhost:27017/kaamsetu_test';

const PHONE = '+9196321';
// Far from every other suite's fixtures so geo queries only see ours.
const ORIGIN = { lat: 50, lng: 10 };

describe('Worker directory, saved workers, weekly goal and price guide', () => {
  let customer: { id: string; token: string };
  let worker: { id: string; token: string };
  let categoryId: Types.ObjectId;
  let thinCategoryId: Types.ObjectId;
  /** Profile ids by name. */
  const ids: Record<string, string> = {};
  let phoneSuffix = 10;

  const auth = (user: { token: string }) => ({ Authorization: `Bearer ${user.token}` });
  const list = (query: Record<string, string | number> = {}) =>
    request(app)
      .get('/api/v1/workers')
      .query({ category: 'dirx-plumbing', ...query });
  const names = (res: request.Response): string[] =>
    res.body.data.workers.map((w: { displayName: string }) => w.displayName);

  async function addWorker(
    name: string,
    profile: Record<string, unknown>,
    user: Record<string, unknown> = {},
    account?: { id: string }
  ): Promise<void> {
    const owner =
      account ?? (await createSignedInUser(`${PHONE}000${phoneSuffix++}`, UserRole.WORKER));
    if (Object.keys(user).length) await UserModel.updateOne({ _id: owner.id }, { $set: user });
    const doc = await WorkerProfileModel.create({
      userId: owner.id,
      displayName: name,
      primaryCategoryId: categoryId,
      onboardingComplete: true,
      ...profile,
    });
    ids[name] = doc._id.toString();
  }

  /** ~1.1 km per 0.01 degree of latitude. Offsets sit mid-cell on the 0.01 degree grid. */
  const at = (latOffset: number) => ({
    type: 'Point',
    coordinates: [ORIGIN.lng, ORIGIN.lat + latOffset],
  });

  const jobDoc = (category: Types.ObjectId, extra: Record<string, unknown>) => ({
    customerId: new Types.ObjectId(customer.id),
    categoryId: category,
    title: 'Directory price fixture',
    location: { type: 'Point', coordinates: [ORIGIN.lng, ORIGIN.lat] },
    address: { line: '1 Test Road', city: 'Panaji', state: 'Goa', pincode: '403001' },
    preferredTime: new Date(),
    urgency: JobUrgency.FLEXIBLE,
    status: JobStatus.COMPLETED,
    ...extra,
  });

  async function cleanup(): Promise<void> {
    const users = await UserModel.find({ phoneNumber: /^\+9196321/ }, { _id: 1 }).lean();
    const userIds = users.map((u) => u._id);
    const jobs = await JobModel.find({ customerId: { $in: userIds } }, { _id: 1 }).lean();
    const jobIds = jobs.map((j) => j._id);
    await Promise.all([
      WorkerProfileModel.deleteMany({ userId: { $in: userIds } }),
      CustomerProfileModel.deleteMany({ userId: { $in: userIds } }),
      SessionModel.deleteMany({ userId: { $in: userIds } }),
      JobEventModel.deleteMany({ jobId: { $in: jobIds } }),
      // The ledger model forbids deletes; go to the collection for test fixtures.
      TransactionModel.collection.deleteMany({ jobId: { $in: jobIds } }),
      JobModel.deleteMany({ _id: { $in: jobIds } }),
      ServiceCategoryModel.deleteMany({ slug: /^dirx-/ }),
      SkillModel.deleteMany({ slug: /^dirx-/ }),
    ]);
    await UserModel.deleteMany({ _id: { $in: userIds } });
  }

  beforeAll(async () => {
    await connectMongoDB({ uri: TEST_MONGODB_URI });
    await Promise.all([
      UserModel.syncIndexes(),
      WorkerProfileModel.syncIndexes(),
      CustomerProfileModel.syncIndexes(),
    ]);
    await cleanup();

    const category = await ServiceCategoryModel.create({
      name: 'Dirx Plumbing',
      slug: 'dirx-plumbing',
    });
    categoryId = category._id;
    thinCategoryId = (await ServiceCategoryModel.create({ name: 'Dirx Thin', slug: 'dirx-thin' }))
      ._id;
    const skill = await SkillModel.create({
      name: 'Dirx Geyser Fitting',
      slug: 'dirx-geyser',
      categoryId,
    });

    customer = await createSignedInUser(`${PHONE}00001`, UserRole.CUSTOMER);
    worker = await createSignedInUser(`${PHONE}00002`, UserRole.WORKER);

    await addWorker(
      'Asha Near',
      {
        serviceLocation: at(0.015),
        serviceArea: { city: 'Panaji', pincode: '403001' },
        skills: [{ skillId: skill._id }],
        rating: { average: 4, count: 5 },
        stats: { completedJobs: 2 },
        pricing: { hourlyRate: 500, customRateDescription: 'Visit charge extra' },
        availabilityStatus: WorkerAvailability.AVAILABLE,
      },
      {},
      worker
    );
    await addWorker('Bina Mid', {
      serviceLocation: at(0.055),
      rating: { average: 5, count: 2 },
      stats: { completedJobs: 9 },
      pricing: { hourlyRate: 300 },
      verificationStatus: WorkerVerificationStatus.VERIFIED,
    });
    await addWorker('Charu Far', {
      serviceLocation: at(0.605), // ~67 km
      rating: { average: 3, count: 1 },
      stats: { completedJobs: 4 },
    });
    await addWorker('Hidden Not Onboarded', {
      serviceLocation: at(0.01),
      onboardingComplete: false,
    });
    await addWorker(
      'Hidden Suspended',
      { serviceLocation: at(0.01) },
      { status: UserStatus.SUSPENDED }
    );
    await addWorker('Hidden Deleted', { serviceLocation: at(0.01), deletedAt: new Date() });
  });

  afterAll(async () => {
    await cleanup();
    await disconnectMongoDB();
  });

  describe('GET /workers', () => {
    it('lists only onboarded, live, active workers and exposes nothing private', async () => {
      const res = await list();

      expect(res.status).toBe(200);
      expect(res.body.data).toMatchObject({ total: 3, page: 1, hasMore: false });
      // Default sort without coordinates is rating.
      expect(names(res)).toEqual(['Bina Mid', 'Asha Near', 'Charu Far']);

      const asha = res.body.data.workers[1];
      expect(asha).toEqual({
        id: ids['Asha Near'],
        displayName: 'Asha Near',
        bio: null,
        profilePhotoUrl: null,
        category: { id: categoryId.toString(), name: 'Dirx Plumbing', slug: 'dirx-plumbing' },
        skills: ['Dirx Geyser Fitting'],
        languages: ['en'],
        city: 'Panaji',
        distanceKm: null,
        hourlyRate: 500,
        rateNote: 'Visit charge extra',
        rating: { average: 4, count: 5 },
        completedJobs: 2,
        availabilityStatus: 'AVAILABLE',
        isVerified: false,
      });
      expect(JSON.stringify(res.body)).not.toContain(PHONE);
      expect(JSON.stringify(res.body)).not.toContain(worker.id);
    });

    it('sorts by distance within the radius when coordinates are given', async () => {
      const res = await list(ORIGIN);
      expect(names(res)).toEqual(['Asha Near', 'Bina Mid']);
      expect(res.body.data.workers.map((w: { distanceKm: number }) => w.distanceKm)).toEqual([
        2, 6,
      ]);

      expect(names(await list({ ...ORIGIN, radiusKm: 100 }))).toHaveLength(3);
      expect(names(await list({ ...ORIGIN, radiusKm: 2 }))).toEqual(['Asha Near']);
      expect(names(await list({ ...ORIGIN, sort: 'rating' }))).toEqual(['Bina Mid', 'Asha Near']);
    });

    it('cannot tell apart two workers in the same grid cell', async () => {
      const grid = await ServiceCategoryModel.create({ name: 'Dirx Grid', slug: 'dirx-grid' });
      // Opposite corners of one cell, well over 1 km apart.
      for (const [name, offset] of [
        ['Cell South West', 0.0005],
        ['Cell North East', 0.0095],
      ] as const) {
        await addWorker(name, {
          primaryCategoryId: grid._id,
          serviceLocation: {
            type: 'Point',
            coordinates: [ORIGIN.lng + offset, ORIGIN.lat + 0.2 + offset],
          },
        });
      }

      const callers = [
        ORIGIN,
        { lat: 50.2005, lng: 10.0005 }, // on top of one of them
        { lat: 50.2095, lng: 10.0095 }, // on top of the other
        { lat: 50.31, lng: 10.17 },
        { lat: 50.2, lng: 9.86 },
      ];
      for (const caller of callers) {
        for (const radiusKm of [1, 10, 50]) {
          const res = await list({ ...caller, radiusKm, category: 'dirx-grid' });
          const distances = res.body.data.workers.map((w: { distanceKm: number }) => w.distanceKm);
          // Both are inside the radius or neither is, at one shared whole distance.
          expect([0, 2]).toContain(distances.length);
          expect(new Set(distances).size).toBeLessThanOrEqual(1);
          for (const km of distances) expect(Number.isInteger(km) && km >= 1).toBe(true);
        }
      }
    });

    it('supports jobs and rate sorts, with unpriced workers last', async () => {
      expect(names(await list({ sort: 'jobs' }))).toEqual(['Bina Mid', 'Charu Far', 'Asha Near']);
      expect(names(await list({ sort: 'rate' }))).toEqual(['Bina Mid', 'Asha Near', 'Charu Far']);
    });

    it('filters by rating, availability and verification', async () => {
      expect(names(await list({ minRating: 4.5 }))).toEqual(['Bina Mid']);
      expect(names(await list({ availableNow: 'true' }))).toEqual(['Asha Near']);
      expect(names(await list({ verifiedOnly: 'true' }))).toEqual(['Bina Mid']);
      expect(names(await list({ verifiedOnly: 'false' }))).toHaveLength(3);
    });

    it('searches name, skill and trade, treating regex characters literally', async () => {
      expect(names(await list({ q: 'charu' }))).toEqual(['Charu Far']);
      expect(names(await list({ q: 'geyser' }))).toEqual(['Asha Near']);
      expect(names(await list({ q: 'dirx plumb' }))).toHaveLength(3);
      expect(names(await list({ q: '.*' }))).toEqual([]);
      expect((await list({ q: '(' })).status).toBe(200);
    });

    it('paginates and returns nothing for an unknown category', async () => {
      const first = await list({ limit: 2 });
      expect(first.body.data).toMatchObject({ total: 3, page: 1, hasMore: true });
      const second = await list({ limit: 2, page: 2 });
      expect(second.body.data).toMatchObject({ page: 2, hasMore: false });
      expect(names(second)).toEqual(['Charu Far']);

      expect((await list({ category: 'dirx-nothing' })).body.data.total).toBe(0);
    });

    it('rejects invalid queries', async () => {
      const bad: Record<string, string | number>[] = [
        { lat: 50 },
        { lng: 10 },
        { ...ORIGIN, radiusKm: 101 },
        { limit: 51 },
        { page: 0 },
        { minRating: 'high' },
        { sort: 'cheapest' },
      ];
      for (const query of bad) {
        expect((await list(query)).status, JSON.stringify(query)).toBe(422);
      }
    });

    it('does not shadow the public profile route', async () => {
      const res = await request(app).get(`/api/v1/workers/${ids['Asha Near']}`);
      expect(res.status).toBe(200);
      expect(res.body.data.displayName).toBe('Asha Near');
      expect(res.body.data.category).toEqual({
        id: categoryId.toString(),
        name: 'Dirx Plumbing',
        slug: 'dirx-plumbing',
      });
      expect(res.body.data).not.toHaveProperty('userId');
    });
  });

  describe('Saved workers', () => {
    const url = (id = '') => `/api/v1/customers/me/saved-workers${id ? `/${id}` : ''}`;
    const save = (id: string) => request(app).put(url(id)).set(auth(customer));
    const unsave = (id: string) => request(app).delete(url(id)).set(auth(customer));
    const saved = async () =>
      names(await request(app).get(url()).set(auth(customer)));

    it('saves idempotently, newest first', async () => {
      const first = await save(ids['Asha Near']!);
      expect(first.status).toBe(200);
      expect(first.body.data).toEqual({ saved: true });
      await save(ids['Bina Mid']!);
      expect((await save(ids['Asha Near']!)).status).toBe(200);

      expect(await saved()).toEqual(['Bina Mid', 'Asha Near']);
      const items = (await request(app).get(url()).set(auth(customer))).body.data.workers;
      for (const item of items) expect(item).not.toHaveProperty('userId');
    });

    it('returns 404 for unknown or unlisted workers', async () => {
      for (const id of [new Types.ObjectId().toString(), 'nope', ids['Hidden Suspended']!]) {
        expect((await save(id)).status, id).toBe(404);
      }
      expect((await unsave(new Types.ObjectId().toString())).status).toBe(404);
      expect((await unsave('nope')).status).toBe(404);
    });

    it('removes idempotently', async () => {
      expect((await unsave(ids['Bina Mid']!)).body.data).toEqual({ saved: false });
      expect((await unsave(ids['Bina Mid']!)).status).toBe(200);
      expect(await saved()).toEqual(['Asha Near']);
    });

    it('enforces the cap of 100 without blocking a re-save', async () => {
      const filler = Array.from({ length: 99 }, () => new Types.ObjectId());
      await CustomerProfileModel.updateOne(
        { userId: customer.id },
        { $push: { savedWorkerIds: { $each: filler } } }
      );

      expect((await save(ids['Charu Far']!)).status).toBe(409);
      expect((await save(ids['Asha Near']!)).status).toBe(200);
    });

    it('is for customers only', async () => {
      expect((await request(app).get(url()).set(auth(worker))).status).toBe(403);
      expect((await request(app).get(url())).status).toBe(401);
    });
  });

  describe('Weekly goal', () => {
    const put = (body: object) =>
      request(app).put('/api/v1/workers/me/goal').set(auth(worker)).send(body);
    const me = async () =>
      (await request(app).get('/api/v1/workers/me').set(auth(worker))).body.data.weeklyGoalPaise;

    it('stores, returns and clears the goal', async () => {
      expect(await me()).toBeNull();
      const res = await put({ weeklyGoalPaise: 500000 });
      expect(res.status).toBe(200);
      expect(res.body.data.weeklyGoalPaise).toBe(500000);
      expect(await me()).toBe(500000);

      expect((await put({ weeklyGoalPaise: null })).status).toBe(200);
      expect(await me()).toBeNull();
    });

    it('validates the amount and role', async () => {
      for (const weeklyGoalPaise of [-1, 100_000_001, 10.5, '500', undefined]) {
        expect((await put({ weeklyGoalPaise })).status, String(weeklyGoalPaise)).toBe(422);
      }
      const res = await request(app)
        .put('/api/v1/workers/me/goal')
        .set(auth(customer))
        .send({ weeklyGoalPaise: 1 });
      expect(res.status).toBe(403);
    });

    it('is never public', async () => {
      await put({ weeklyGoalPaise: 12345 });
      const profile = await request(app).get(`/api/v1/workers/${ids['Asha Near']}`);
      const directory = await list();
      expect(JSON.stringify([profile.body, directory.body])).not.toContain('weeklyGoal');
    });
  });

  describe('GET /categories/price-guide', () => {
    it('computes quartiles from completed, priced jobs only', async () => {
      await JobModel.insertMany([
        ...[500, 100, 400, 200, 300].map((estimatedPrice) =>
          jobDoc(categoryId, { estimatedPrice })
        ),
        jobDoc(categoryId, { estimatedPrice: 9000, status: JobStatus.CANCELLED }),
        jobDoc(categoryId, { estimatedPrice: null }),
        jobDoc(thinCategoryId, { estimatedPrice: 100 }),
        jobDoc(thinCategoryId, { estimatedPrice: 200 }),
      ]);
      priceGuideService.clearCache();

      const res = await request(app).get('/api/v1/categories/price-guide');
      expect(res.status).toBe(200);
      const bySlug = new Map(
        res.body.data.entries.map((e: { category: { slug: string } }) => [e.category.slug, e])
      );

      expect(bySlug.get('dirx-plumbing')).toMatchObject({
        sampleSize: 5,
        low: 200,
        typical: 300,
        high: 400,
      });
      expect(bySlug.get('dirx-thin')).toMatchObject({
        sampleSize: 2,
        low: null,
        typical: null,
        high: null,
      });
    });
  });

  describe('Completed jobs count', () => {
    it('rises when a worker actually completes work', async () => {
      const job = await JobModel.create(
        jobDoc(categoryId, {
          status: JobStatus.IN_PROGRESS,
          assignedWorkerId: worker.id,
          estimatedPrice: 250,
        })
      );
      await JobModel.insertMany(
        [1, 2].map(() => jobDoc(categoryId, { assignedWorkerId: new Types.ObjectId(worker.id) }))
      );

      await jobService.completeJob(job._id.toString(), worker.id);

      // Three real completions now outnumber the two previously recorded.
      expect((await list({ q: 'Asha' })).body.data.workers[0].completedJobs).toBe(3);
    });
  });
});
