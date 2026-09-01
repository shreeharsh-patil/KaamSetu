import { userRepository } from '../src/modules/users/user.repository.js';
import { sessionRepository } from '../src/modules/sessions/session.repository.js';
import { signAccessToken } from '../src/modules/auth/token.util.js';
import type { UserRole } from '@kaamsetu/types';

export async function createSignedInUser(
  phoneNumber: string,
  role: UserRole
): Promise<{ id: string; token: string }> {
  const user = await userRepository.create({ phoneNumber, role });
  const session = await sessionRepository.create({
    userId: user.id,
    refreshTokenHash: `directory-hash-${phoneNumber}`,
    expiresAt: new Date(Date.now() + 60 * 60 * 1000),
  });
  const token = signAccessToken({
    userId: user.id,
    role: user.role,
    sessionId: session.id,
    familyId: session.familyId,
  });
  return { id: user.id, token };
}
