import { Role } from '../enums/role.enum';

/** The user object that JwtAuthGuard attaches to `request.user`. */
export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  /** JWT id, used to revoke the token on logout */
  jti: string;
  /** JWT expiry (seconds since epoch) */
  exp: number;
}
