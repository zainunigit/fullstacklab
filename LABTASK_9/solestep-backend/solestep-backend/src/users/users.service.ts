import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { flowLog } from '../common/utils/flow-logger';
import { hashPassword } from '../common/utils/password.util';
import { RegisterDto } from './dto/register.dto';
import { UpdateUserDto } from './dto/update-user.dto';

export interface UserRecord {
  id: number;
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  createdAt: string;
}

@Injectable()
export class UsersService {
  private users: UserRecord[] = [];
  private idCounter = 1;

  constructor() {
    // Demo admin account so admin-only routes can be tested. Change/remove for real use.
    this.users.push({
      id: this.idCounter++,
      fullName: 'SoleStep Admin',
      email: 'admin@solestep.com',
      passwordHash: hashPassword('Admin@123'),
      role: Role.Admin,
      createdAt: new Date().toISOString(),
    });
  }

  register(dto: RegisterDto) {
    flowLog('6 SERVICE', `UsersService.register(${dto.email})`);
    if (this.findByEmail(dto.email)) {
      throw new ConflictException('An account with this email already exists');
    }
    const user: UserRecord = {
      id: this.idCounter++,
      fullName: dto.fullName,
      email: dto.email,
      passwordHash: hashPassword(dto.password),
      role: Role.Customer, // public sign-up can never create an admin
      createdAt: new Date().toISOString(),
    };
    this.users.push(user);
    return this.toPublic(user);
  }

  getAllUsers() {
    flowLog('6 SERVICE', 'UsersService.getAllUsers()');
    return this.users.map((user) => this.toPublic(user));
  }

  getUserById(id: number) {
    flowLog('6 SERVICE', `UsersService.getUserById(${id})`);
    const user = this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.toPublic(user);
  }

  updateUser(id: number, dto: UpdateUserDto) {
    flowLog('6 SERVICE', `UsersService.updateUser(${id})`);
    const user = this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    if (dto.email && dto.email !== user.email && this.findByEmail(dto.email)) {
      throw new ConflictException('An account with this email already exists');
    }
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.email !== undefined) user.email = dto.email;
    return this.toPublic(user);
  }

  deleteUser(id: number) {
    flowLog('6 SERVICE', `UsersService.deleteUser(${id})`);
    if (!this.findById(id)) throw new NotFoundException('User not found');
    this.users = this.users.filter((user) => user.id !== id);
    return { message: 'User deleted successfully' };
  }

  // ---- helpers used by AuthService and JwtAuthGuard ----
  findById(id: number): UserRecord | undefined {
    return this.users.find((user) => user.id === id);
  }

  findByEmail(email: string): UserRecord | undefined {
    const normalized = String(email ?? '').trim().toLowerCase();
    return this.users.find((user) => user.email === normalized);
  }

  setPassword(id: number, newPassword: string) {
    const user = this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    user.passwordHash = hashPassword(newPassword);
  }

  toPublic(user: UserRecord) {
    return { id: user.id, fullName: user.fullName, email: user.email, role: user.role, createdAt: user.createdAt };
  }
}
