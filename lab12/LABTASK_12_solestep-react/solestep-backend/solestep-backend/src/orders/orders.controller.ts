import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { flowLog } from '../common/utils/flow-logger';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { OrdersService } from './orders.service';

// Every order route needs a logged-in user. Customers only see their own orders, admins see all.
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  createOrder(@CurrentUser() user: AuthUser, @Body() order: CreateOrderDto) {
    flowLog('5 CONTROLLER', 'OrdersController.createOrder()');
    return this.ordersService.createOrder(user, order);
  }

  @Get()
  getAllOrders(@CurrentUser() user: AuthUser) {
    flowLog('5 CONTROLLER', 'OrdersController.getAllOrders()');
    return this.ordersService.getAllOrders(user);
  }

  @Get(':id')
  getOrderById(@CurrentUser() user: AuthUser, @Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'OrdersController.getOrderById()');
    return this.ordersService.getOrderById(id, user);
  }

  @Roles(Role.Admin)
  @Patch(':id/status')
  updateStatus(@Param('id', ParseIdPipe) id: number, @Body() body: UpdateOrderStatusDto) {
    flowLog('5 CONTROLLER', 'OrdersController.updateStatus()');
    return this.ordersService.updateStatus(id, body.status);
  }

  @Patch(':id')
  updateOrder(@CurrentUser() user: AuthUser, @Param('id', ParseIdPipe) id: number, @Body() data: UpdateOrderDto) {
    flowLog('5 CONTROLLER', 'OrdersController.updateOrder()');
    return this.ordersService.updateOrder(id, data, user);
  }

  @Delete(':id')
  cancelOrder(@CurrentUser() user: AuthUser, @Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'OrdersController.cancelOrder()');
    return this.ordersService.cancelOrder(id, user);
  }
}
