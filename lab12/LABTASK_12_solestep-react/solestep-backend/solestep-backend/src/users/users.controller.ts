import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { SelfOrAdminGuard } from '../common/guards/self-or-admin.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { flowLog } from '../common/utils/flow-logger';
import { RateLimit } from '../common/decorators/rate-limit.decorator';
import { RegisterDto } from './dto/register.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Public()
  @RateLimit(10, 60)
  @Post('register')
  register(@Body() user: RegisterDto) {
    flowLog('5 CONTROLLER', 'UsersController.register()');
    return this.usersService.register(user);
  }

  @Roles(Role.Admin)
  @Get()
  getAllUsers() {
    flowLog('5 CONTROLLER', 'UsersController.getAllUsers()');
    return this.usersService.getAllUsers();
  }

  @UseGuards(SelfOrAdminGuard)
  @Get(':id')
  getUserById(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'UsersController.getUserById()');
    return this.usersService.getUserById(id);
  }

  @UseGuards(SelfOrAdminGuard)
  @Patch(':id')
  updateUser(@Param('id', ParseIdPipe) id: number, @Body() user: UpdateUserDto) {
    flowLog('5 CONTROLLER', 'UsersController.updateUser()');
    return this.usersService.updateUser(id, user);
  }

  @UseGuards(SelfOrAdminGuard)
  @Delete(':id')
  deleteUser(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'UsersController.deleteUser()');
    return this.usersService.deleteUser(id);
  }
}
