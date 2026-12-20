import { Injectable } from '@nestjs/common';

/**
 * Remembers the ids (jti) of tokens that were logged out, so JwtAuthGuard can refuse them
 * even though they have not expired yet. In-memory only (cleared on server restart).
 */
@Injectable()
export class TokenBlacklistService {
  private readonly revoked = new Map<string, number>(); // jti -> exp (seconds since epoch)

  revoke(jti: string, expSeconds: number) {
    this.revoked.set(jti, expSeconds);
    this.purgeExpired();
  }

  isRevoked(jti: string): boolean {
    return this.revoked.has(jti);
  }

  private purgeExpired() {
    const nowSeconds = Date.now() / 1000;
    for (const [jti, exp] of this.revoked) {
      if (exp < nowSeconds) this.revoked.delete(jti);
    }
  }
}
