import { Types } from 'mongoose';
import { WorkerProfileModel } from './worker-profile.model.js';

/**
 * Public worker data carries the profile id only, so endpoints that act on a
 * worker's account accept it too. A profile id becomes that worker's user id;
 * anything else (a user id, or junk for validation to reject) is returned as is.
 */
export async function toWorkerUserId(id: string): Promise<string> {
  if (!Types.ObjectId.isValid(id)) return id;

  const profile = await WorkerProfileModel.findById(id, { userId: 1 }).lean().exec();
  return profile ? profile.userId.toString() : id;
}
