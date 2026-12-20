import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { flowLog } from '../common/utils/flow-logger';
import { UserEntity } from '../database/entities/user.entity';
import { RegisterDto } from './dto/register.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly usersRepo: Repository<UserEntity>,
  ) {}

  async register(dto: RegisterDto) {
    flowLog('6 SERVICE', `UsersService.register(${dto.email})`);
    if (await this.findByEmail(dto.email)) {
      throw new ConflictException('An account with this email already exists');
    }
    const user = this.usersRepo.create({
      fullName: dto.fullName,
      email: dto.email,
      passwordHash: await bcrypt.hash(dto.password, 10),
      role: Role.Customer, // public sign-up can never create an admin
    });
    const saved = await this.usersRepo.save(user);
    return this.toPublic(saved);
  }

  async getAllUsers() {
    flowLog('6 SERVICE', 'UsersService.getAllUsers()');
    const users = await this.usersRepo.find({ order: { id: 'ASC' } });
    return users.map((user) => this.toPublic(user));
  }

  async getUserById(id: number) {
    flowLog('6 SERVICE', `UsersService.getUserById(${id})`);
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    return this.toPublic(user);
  }

  async updateUser(id: number, dto: UpdateUserDto) {
    flowLog('6 SERVICE', `UsersService.updateUser(${id})`);
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    if (dto.email && dto.email !== user.email && (await this.findByEmail(dto.email))) {
      throw new ConflictException('An account with this email already exists');
    }
    if (dto.fullName !== undefined) user.fullName = dto.fullName;
    if (dto.email !== undefined) user.email = dto.email;
    const saved = await this.usersRepo.save(user);
    return this.toPublic(saved);
  }

  async deleteUser(id: number) {
    flowLog('6 SERVICE', `UsersService.deleteUser(${id})`);
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    await this.usersRepo.remove(user);
    return { message: 'User deleted successfully' };
  }

  // ---- helpers used by AuthService and JwtAuthGuard ----
  async findById(id: number): Promise<UserEntity | null> {
    return this.usersRepo.findOneBy({ id });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const normalized = String(email ?? '').trim().toLowerCase();
    return this.usersRepo.findOneBy({ email: normalized });
  }

  async setPassword(id: number, newPassword: string) {
    const user = await this.findById(id);
    if (!user) throw new NotFoundException('User not found');
    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await this.usersRepo.save(user);
  }

  toPublic(user: UserEntity) {
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt instanceof Date ? user.createdAt.toISOString() : user.createdAt,
    };
  }
}