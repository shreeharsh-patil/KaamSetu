import { Types } from 'mongoose';
import type { IDirectoryWorker } from '@kaamsetu/types';
import {
  customerProfileRepository,
  type ICustomerProfileRepository,
} from './customer-profile.repository.js';
import { customerProfileService, CustomerProfileService } from './customer-profile.service.js';
import {
  workerDirectoryService,
  WorkerDirectoryService,
} from '../worker-profiles/worker-directory.service.js';
import { WorkerProfileModel } from '../worker-profiles/worker-profile.model.js';
import { ConflictError, NotFoundError } from '../../errors/index.js';

export const SAVED_WORKERS_LIMIT = 100;

export class SavedWorkersService {
  constructor(
    private readonly customerRepo: ICustomerProfileRepository = customerProfileRepository,
    private readonly customers: CustomerProfileService = customerProfileService,
    private readonly directory: WorkerDirectoryService = workerDirectoryService
  ) {}

  /** Newest first. Workers who are no longer listed are left out. */
  async list(userId: string): Promise<IDirectoryWorker[]> {
    const ids = await this.customerRepo.listSavedWorkerIds(userId);
    return this.directory.findByIds(ids.reverse());
  }

  async save(userId: string, workerProfileId: string): Promise<void> {
    const [worker] = await this.directory.findByIds([workerProfileId]);
    if (!worker) throw new NotFoundError('Worker not found');

    await this.customers.getOrCreateMyProfile(userId);
    const saved = await this.customerRepo.addSavedWorker(userId, worker.id, SAVED_WORKERS_LIMIT);
    if (!saved) {
      throw new ConflictError(`You can save up to ${SAVED_WORKERS_LIMIT} workers`);
    }
  }

  /** A worker who has since been unlisted can still be removed. */
  async unsave(userId: string, workerProfileId: string): Promise<void> {
    if (!Types.ObjectId.isValid(workerProfileId)) throw new NotFoundError('Worker not found');

    const removed = await this.customerRepo.removeSavedWorker(userId, workerProfileId);
    if (!removed && !(await WorkerProfileModel.exists({ _id: workerProfileId }))) {
      throw new NotFoundError('Worker not found');
    }
  }
}

export const savedWorkersService = new SavedWorkersService();
