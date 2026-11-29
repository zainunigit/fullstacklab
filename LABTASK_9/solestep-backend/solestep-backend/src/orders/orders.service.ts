import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { flowLog } from '../common/utils/flow-logger';
import { CartService } from '../cart/cart.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  private orders: any[] = [];
  private idCounter = 1;

  constructor(private readonly cartService: CartService) {}

  createOrder(user: AuthUser, data: CreateOrderDto) {
    flowLog('6 SERVICE', `OrdersService.createOrder(user #${user.id})`);
    const summary = this.cartService.getSummary(user.id);
    if (!summary.items.length) throw new BadRequestException('Cannot place an order with an empty cart');

    const order = {
      id: this.idCounter++,
      userId: user.id,
      customer: {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        address: data.address,
        city: data.city,
        postalCode: data.postalCode,
      },
      paymentMethod: data.paymentMethod,
      items: summary.items.map((item) => ({ ...item })), // snapshot, so later cart changes do not alter the order
      subtotal: summary.subtotal,
      shipping: summary.shipping,
      total: summary.total,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    this.orders.push(order);
    this.cartService.clearCart(user.id);
    return order;
  }

  getAllOrders(user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.getAllOrders(user #${user.id}, ${user.role})`);
    return user.role === Role.Admin ? this.orders : this.orders.filter((order) => order.userId === user.id);
  }

  getOrderById(id: number, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.getOrderById(${id})`);
    return this.findAccessible(id, user);
  }

  updateOrder(id: number, data: UpdateOrderDto, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.updateOrder(${id})`);
    const order = this.findAccessible(id, user);
    if (order.status !== 'Pending') {
      throw new BadRequestException(`Only Pending orders can be edited (this order is ${order.status})`);
    }
    Object.assign(order.customer, Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined)));
    return order;
  }

  // admin only (enforced by @Roles on the controller route)
  updateStatus(id: number, status: string) {
    flowLog('6 SERVICE', `OrdersService.updateStatus(${id} -> ${status})`);
    const order = this.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Order not found');
    order.status = status;
    return order;
  }

  cancelOrder(id: number, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.cancelOrder(${id})`);
    const order = this.findAccessible(id, user);
    if (order.status === 'Cancelled') throw new BadRequestException('Order is already cancelled');
    if (order.status === 'Shipped' || order.status === 'Delivered') {
      throw new BadRequestException(`A ${order.status} order can no longer be cancelled`);
    }
    order.status = 'Cancelled';
    return { message: 'Order cancelled', order };
  }

  /** Returns the order if it exists AND the user owns it (or is an admin). */
  private findAccessible(id: number, user: AuthUser) {
    const order = this.orders.find((item) => item.id === id);
    if (!order) throw new NotFoundException('Order not found');
    if (user.role !== Role.Admin && order.userId !== user.id) {
      throw new ForbiddenException('You can only access your own orders');
    }
    return order;
  }
}
