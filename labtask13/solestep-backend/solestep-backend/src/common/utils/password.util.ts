import * as bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

/** Hashes a password with bcrypt, the format registration and the seed already store. */
export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(password: string, stored: string): Promise<boolean> {
  return bcrypt.compare(password, stored || '');
}
