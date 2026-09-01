import { JobStatus, type IPriceGuideEntry } from '@kaamsetu/types';
import { JobModel } from '../jobs/job.model.js';
import {
  serviceCategoryRepository,
  type IServiceCategoryRepository,
} from './service-category.repository.js';

const MIN_SAMPLE = 3;
const CACHE_MS = 5 * 60 * 1000;

/** Linear interpolation between closest ranks; `sorted` is ascending and non-empty. */
export function percentile(sorted: number[], fraction: number): number {
  const position = (sorted.length - 1) * fraction;
  const lower = Math.floor(position);
  const low = sorted[lower]!;
  const high = sorted[Math.ceil(position)]!;
  return low + (high - low) * (position - lower);
}

export class PriceGuideService {
  private cache: { expiresAt: number; entries: IPriceGuideEntry[] } | null = null;

  constructor(
    private readonly categoryRepo: IServiceCategoryRepository = serviceCategoryRepository
  ) {}

  /** Per active category, from the recorded prices of completed jobs (rupees). */
  async getEntries(): Promise<IPriceGuideEntry[]> {
    if (this.cache && Date.now() < this.cache.expiresAt) return this.cache.entries;

    const [categories, groups] = await Promise.all([
      this.categoryRepo.findAll(true),
      JobModel.aggregate<{ _id: unknown; prices: number[] }>([
        { $match: { status: JobStatus.COMPLETED, deletedAt: null, estimatedPrice: { $gt: 0 } } },
        { $group: { _id: '$categoryId', prices: { $push: '$estimatedPrice' } } },
      ]).exec(),
    ]);
    const pricesByCategory = new Map(
      groups.map((g) => [String(g._id), g.prices.sort((a, b) => a - b)])
    );

    const entries = categories.map((category) => {
      const prices = pricesByCategory.get(category.id) ?? [];
      const figure = (fraction: number) =>
        prices.length >= MIN_SAMPLE ? Math.round(percentile(prices, fraction)) : null;

      return {
        category: { id: category.id, name: category.name, slug: category.slug },
        sampleSize: prices.length,
        low: figure(0.25),
        typical: figure(0.5),
        high: figure(0.75),
      };
    });

    this.cache = { expiresAt: Date.now() + CACHE_MS, entries };
    return entries;
  }

  clearCache(): void {
    this.cache = null;
  }
}

export const priceGuideService = new PriceGuideService();
