import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { connectMongoDB, disconnectMongoDB } from '../src/database/mongodb.js';
import { createSignedInUser } from './directory-helpers.js';
import { matchingService } from '../src/modules/matching/matching.service.js';
import { matchingQueue } from '../src/modules/matching/queue/matching.queue.js';
import { jobOfferService } from '../src/modules/job-offers/job-offer.service.js';
import { UserModel } from '../src/modules/users/user.model.js';
import { SessionModel } from '../src/modules/sessions/session.model.js';
import { WorkerProfileModel } from '../src/modules/worker-profiles/worker-profile.model.js';
import { ServiceCategoryModel } from '../src/modules/service-categories/service-category.model.js';
import { SkillModel } from '../src/modules/skills/skill.model.js';
import { JobModel } from '../src/modules/jobs/job.model.js';
import { JobOfferModel } from '../src/modules/job-offers/job-offer.model.js';
import { JobEventModel } from '../src/modules/job-events/job-event.model.js';
import { ReviewModel } from '../src/modules/reviews/review.model.js';
import { NotificationModel } from '../src/modules/notifications/notification.model.js';
import { ReportModel } from '../src/modules/reports/report.model.js';
import { UserRole, JobStatus, JobOfferStatus, WorkerAvailability } from '@kaamsetu/types';

const TEST_MONGODB_URI =
  process.env['MONGODB_URI'] || 'mongodb://localhost:27017/kaamsetu_test';

const PHONE = '+9196322';
const ORIGIN: [number, number] = [20, 40];

describe('Requesting a specific worker', () => {
  let customer: { id: string; token: string };
  let categoryId: string;
  let skillId: string;
  const workers: Record<string, { id: string; token: string }> = {};
  const createdJobs: string[] = [];

  const auth = (user: { token: string }) => ({ Authorization: `Bearer ${user.token}` });
  const regulars = () => ['a', 'b', 'c'].map((k) => workers[k]!.id).sort();

  async function createJob(
    preferredWorkerId?: string,
    extra: Record<string, unknown> = {},
    storedAs = preferredWorkerId
  ): Promise<string> {
    const res = await request(app)
      .post('/api/v1/jobs')
      .set(auth(customer))
      .send({
        categoryId,
        title: 'Leaking kitchen tap',
        location: { coordinates: ORIGIN },
        address: { line: '12 Test Street', city: 'Panaji', state: 'Goa', pincode: '403001' },
        preferredTime: new Date(Date.now() + 3_600_000).toISOString(),
        urgency: 'TODAY',
        publishImmediately: true,
        ...(preferredWorkerId ? { preferredWorkerId } : {}),
        ...extra,
      });
    expect(res.status).toBe(201);
    expect(res.body.data.job.preferredWorkerId).toBe(storedAs ?? null);
    createdJobs.push(res.body.data.job.id);
    return res.body.data.job.id;
  }

  const pendingRecipients = async (jobId: string): Promise<string[]> =>
    (await JobOfferModel.find({ jobId, status: JobOfferStatus.PENDING }))
      .map((o) => o.workerId.toString())
      .sort();

  const offerFor = async (jobId: string, workerId: string): Promise<string> =>
    (await JobOfferModel.findOne({ jobId, workerId }))!._id.toString();

  async function cleanup(): Promise<void> {
    const users = await UserModel.find({ phoneNumber: /^\+9196322/ }, { _id: 1 }).lean();
    const userIds = users.map((u) => u._id);
    const jobs = await JobModel.find({ customerId: { $in: userIds } }, { _id: 1 }).lean();
    const jobIds = jobs.map((j) => j._id);
    await Promise.all([
      WorkerProfileModel.deleteMany({ userId: { $in: userIds } }),
      SessionModel.deleteMany({ userId: { $in: userIds } }),
      JobOfferModel.deleteMany({ jobId: { $in: jobIds } }),
      JobEventModel.deleteMany({ jobId: { $in: jobIds } }),
      ReviewModel.deleteMany({ reviewerId: { $in: userIds } }),
      NotificationModel.deleteMany({ userId: { $in: userIds } }),
      ReportModel.deleteMany({ reporterId: { $in: userIds } }),
      JobModel.deleteMany({ _id: { $in: jobIds } }),
      ServiceCategoryModel.deleteMany({ slug: /^pref-/ }),
      SkillModel.deleteMany({ slug: /^pref-/ }),
    ]);
    await UserModel.deleteMany({ _id: { $in: userIds } });
  }

  beforeAll(async () => {
    await connectMongoDB({ uri: TEST_MONGODB_URI });
    await Promise.all([WorkerProfileModel.syncIndexes(), JobOfferModel.syncIndexes()]);
    await cleanup();

    categoryId = (
      await ServiceCategoryModel.create({ name: 'Pref Plumbing', slug: 'pref-plumbing' })
    )._id.toString();
    const otherCategory = await ServiceCategoryModel.create({
      name: 'Pref Painting',
      slug: 'pref-painting',
    });
    skillId = (
      await SkillModel.create({ name: 'Pref Taps', slug: 'pref-taps', categoryId })
    )._id.toString();
    customer = await createSignedInUser(`${PHONE}00001`, UserRole.CUSTOMER);

    // 'chosen' is the farthest, so ordinary ranking would leave them out of wave 1.
    const fixtures: Array<[string, number, Record<string, unknown>]> = [
      ['a', 0.01, {}],
      ['b', 0.02, {}],
      ['c', 0.03, {}],
      ['chosen', 0.09, { skills: [{ skillId }] }],
      ['offline', 0.04, { availabilityStatus: WorkerAvailability.OFFLINE }],
      ['painter', 0.1, { primaryCategoryId: otherCategory._id }],
    ];
    let suffix = 10;
    for (const [name, offset, extra] of fixtures) {
      const user = await createSignedInUser(`${PHONE}000${suffix++}`, UserRole.WORKER);
      workers[name] = user;
      await WorkerProfileModel.create({
        userId: user.id,
        displayName: `Pref ${name}`,
        primaryCategoryId: categoryId,
        onboardingComplete: true,
        availabilityStatus: WorkerAvailability.AVAILABLE,
        serviceRadiusKm: 30,
        serviceLocation: { type: 'Point', coordinates: [ORIGIN[0], ORIGIN[1] + offset] },
        ...extra,
      });
    }
  });

  afterEach(() => {
    for (const jobId of createdJobs) matchingQueue.clearFallbackTimer(`matching:${jobId}`);
  });

  afterAll(async () => {
    await matchingQueue.close();
    await cleanup();
    await disconnectMongoDB();
  });

  it('offers the first wave to an eligible preferred worker only, then carries on', async () => {
    const chosen = workers['chosen']!;
    const jobId = await createJob(chosen.id);

    const first = await matchingService.startMatching(jobId);
    expect(first.offers.map((o) => o.workerId)).toEqual([chosen.id]);
    expect((await JobModel.findById(jobId))!.status).toBe(JobStatus.OFFERED);

    await jobOfferService.rejectOffer(await offerFor(jobId, chosen.id), chosen.id);

    const next = await pendingRecipients(jobId);
    expect(next).toHaveLength(3);
    expect(next).not.toContain(chosen.id);
  });

  it('carries on after the preferred offer expires', async () => {
    const chosen = workers['chosen']!;
    const jobId = await createJob(chosen.id);
    await matchingService.startMatching(jobId);

    await matchingService.expireOffer(jobId, await offerFor(jobId, chosen.id));

    expect(await pendingRecipients(jobId)).toEqual(regulars());
  });

  it('ignores a preferred worker who is not available', async () => {
    const jobId = await createJob(workers['offline']!.id);
    await matchingService.startMatching(jobId);
    expect(await pendingRecipients(jobId)).toEqual(regulars());
  });

  it('does not let another trade jump the queue when no skill is named', async () => {
    const jobId = await createJob(workers['painter']!.id);
    await matchingService.startMatching(jobId);
    expect(await pendingRecipients(jobId)).toEqual(regulars());
  });

  it('honours required skills', async () => {
    const chosen = workers['chosen']!;
    const withSkill = await createJob(chosen.id, { requiredSkills: [skillId] });
    await matchingService.startMatching(withSkill);
    expect(await pendingRecipients(withSkill)).toEqual([chosen.id]);

    const lacking = await createJob(workers['a']!.id, { requiredSkills: [skillId] });
    await matchingService.startMatching(lacking);
    expect(await pendingRecipients(lacking)).toEqual([chosen.id]);
  });

  it('shows the preference to the customer but not to the worker', async () => {
    const chosen = workers['chosen']!;
    const jobId = await createJob(chosen.id);
    await matchingService.startMatching(jobId);

    const mine = await request(app).get(`/api/v1/jobs/${jobId}`).set(auth(customer));
    expect(mine.body.data.job.preferredWorkerId).toBe(chosen.id);

    const accepted = await request(app)
      .post(`/api/v1/offers/${await offerFor(jobId, chosen.id)}/accept`)
      .set(auth(chosen));
    expect(accepted.status).toBe(200);
    expect(accepted.body.data.job.status).toBe(JobStatus.ACCEPTED);
    expect(accepted.body.data.job).not.toHaveProperty('preferredWorkerId');
  });

  describe('worker profile ids', () => {
    const profileId = async (name: string): Promise<string> =>
      (await WorkerProfileModel.findOne({ userId: workers[name]!.id }))!._id.toString();

    it('are accepted as preferredWorkerId', async () => {
      const chosen = workers['chosen']!;
      const jobId = await createJob(await profileId('chosen'), {}, chosen.id);
      await matchingService.startMatching(jobId);
      expect(await pendingRecipients(jobId)).toEqual([chosen.id]);
    });

    it('are accepted when reporting a worker', async () => {
      for (const targetId of [await profileId('a'), workers['a']!.id]) {
        const res = await request(app).post('/api/v1/reports').set(auth(customer)).send({
          targetType: 'USER',
          targetId,
          reason: 'OTHER',
          description: 'Profile id report check',
        });
        expect(res.status).toBe(201);
        expect(res.body.data.targetId).toBe(workers['a']!.id);
      }
    });

    it('are accepted when listing reviews, without revealing the user id', async () => {
      const chosen = workers['chosen']!;
      await ReviewModel.create({
        jobId: await createJob(),
        reviewerId: customer.id,
        revieweeId: chosen.id,
        rating: 5,
      });
      const id = await profileId('chosen');

      const byProfile = await request(app).get(`/api/v1/reviews/workers/${id}`);
      expect(byProfile.body.data.items).toHaveLength(1);
      expect(byProfile.body.data.items[0].revieweeId).toBe(id);
      expect(JSON.stringify(byProfile.body)).not.toContain(chosen.id);

      const byUser = await request(app).get(`/api/v1/reviews/workers/${chosen.id}`);
      expect(byUser.body.data.items[0].revieweeId).toBe(chosen.id);
    });
  });

  it('rejects a malformed preferred worker id', async () => {
    const res = await request(app)
      .post('/api/v1/jobs')
      .set(auth(customer))
      .send({ categoryId, preferredWorkerId: 'abc' });
    expect(res.status).toBe(422);
  });

  it('notifies each side as the job moves, and the worker when it is cancelled', async () => {
    const worker = workers['a']!;
    const titles = async (userId: string, jobId: string): Promise<string[]> =>
      (await NotificationModel.find({ userId, 'data.jobId': jobId }).sort({ createdAt: 1 })).map((n) => n.title);
    const has = (userId: string, jobId: string, title: string) =>
      vi.waitFor(async () => expect(await titles(userId, jobId)).toContain(title), 5000);
    const act = async (path: string, user: { token: string }, body = {}) => {
      const res = await request(app).post(`/api/v1/${path}`).set(auth(user)).send(body);
      expect(res.status).toBe(200);
    };

    const jobId = await createJob(worker.id);
    await matchingService.startMatching(jobId);
    await has(worker.id, jobId, 'New job offer');
    await act(`offers/${await offerFor(jobId, worker.id)}/accept`, worker);
    await has(customer.id, jobId, 'A worker took your job');
    await act(`jobs/${jobId}/start-travel`, worker);
    await has(customer.id, jobId, 'Your worker is on the way');
    await act(`jobs/${jobId}/cancel`, customer, { reason: 'Fixed it myself' });
    await has(worker.id, jobId, 'Job cancelled');
    expect(await titles(customer.id, jobId)).not.toContain('Job cancelled');
  });
});
