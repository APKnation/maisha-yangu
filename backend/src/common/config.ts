import { ConfigModule } from '@nestjs/config';

export const config = () =>
  ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' });

/** Shared by the identity service (signs) and the gateway (verifies). */
export function jwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret) return secret;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set in production.');
  }
  return 'dev-secret-change-me';
}
