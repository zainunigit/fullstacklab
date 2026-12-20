import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CartService } from '../cart/cart.service';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { flowLog } from '../common/utils/flow-logger';
import { OrderItemEntity } from '../database/entities/order-item.entity';
import { OrderEntity } from '../database/entities/order.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(OrderEntity)
    private readonly ordersRepo: Repository<OrderEntity>,
    private readonly cartService: CartService,
  ) {}

  async createOrder(user: AuthUser, data: CreateOrderDto) {
    flowLog('6 SERVICE', `OrdersService.createOrder(user #${user.id})`);
    const summary = await this.cartService.getSummary(user.id);
    if (!summary.items.length) {
      throw new BadRequestException('Cannot place an order with an empty cart');
    }

    const order = this.ordersRepo.create({
      userId: user.id,
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      address: data.address,
      city: data.city,
      postalCode: data.postalCode,
      paymentMethod: data.paymentMethod,
      subtotal: summary.subtotal,
      shipping: summary.shipping,
      total: summary.total,
      status: 'Pending',
      items: summary.items.map((item) => {
        const orderItem = new OrderItemEntity();
        orderItem.productId = item.productId;
        orderItem.name = item.name;
        orderItem.category = item.category;
        orderItem.price = item.price;
        orderItem.quantity = item.quantity;
        orderItem.size = item.size;
        return orderItem;
      }),
    });

    const saved = await this.ordersRepo.save(order);
    await this.cartService.clearCart(user.id);
    return this.toOrderResponse(saved);
  }

  async getAllOrders(user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.getAllOrders(user #${user.id}, ${user.role})`);
    const rows =
      user.role === Role.Admin
        ? await this.ordersRepo.find({ relations: { items: true }, order: { id: 'ASC' } })
        : await this.ordersRepo.find({
            where: { userId: user.id },
            relations: { items: true },
            order: { id: 'ASC' },
          });
    return rows.map((row) => this.toOrderResponse(row));
  }

  async getOrderById(id: number, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.getOrderById(${id})`);
    const order = await this.findAccessible(id, user);
    return this.toOrderResponse(order);
  }

  async updateOrder(id: number, data: UpdateOrderDto, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.updateOrder(${id})`);
    const order = await this.findAccessible(id, user);
    if (order.status !== 'Pending') {
      throw new BadRequestException(
        `Only Pending orders can be edited (this order is ${order.status})`,
      );
    }
    const defined = Object.fromEntries(
      Object.entries(data).filter(([, value]) => value !== undefined),
    );
    Object.assign(order, defined);
    const saved = await this.ordersRepo.save(order);
    return this.toOrderResponse(saved);
  }

  // admin only (enforced by @Roles on the controller route)
  async updateStatus(id: number, status: string) {
    flowLog('6 SERVICE', `OrdersService.updateStatus(${id} -> ${status})`);
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    order.status = status;
    const saved = await this.ordersRepo.save(order);
    return this.toOrderResponse(saved);
  }

  async cancelOrder(id: number, user: AuthUser) {
    flowLog('6 SERVICE', `OrdersService.cancelOrder(${id})`);
    const order = await this.findAccessible(id, user);
    if (order.status === 'Cancelled') {
      throw new BadRequestException('Order is already cancelled');
    }
    if (order.status === 'Shipped' || order.status === 'Delivered') {
      throw new BadRequestException(`A ${order.status} order can no longer be cancelled`);
    }
    order.status = 'Cancelled';
    const saved = await this.ordersRepo.save(order);
    return { message: 'Order cancelled', order: this.toOrderResponse(saved) };
  }

  /** Returns the order if it exists AND the user owns it (or is an admin). */
  private async findAccessible(id: number, user: AuthUser): Promise<OrderEntity> {
    const order = await this.ordersRepo.findOne({
      where: { id },
      relations: { items: true },
    });
    if (!order) throw new NotFoundException('Order not found');
    if (user.role !== Role.Admin && order.userId !== user.id) {
      throw new ForbiddenException('You can only access your own orders');
    }
    return order;
  }

  private toOrderResponse(order: OrderEntity) {
    return {
      id: order.id,
      userId: order.userId,
      customer: {
        firstName: order.firstName,
        lastName: order.lastName,
        email: order.email,
        address: order.address,
        city: order.city,
        postalCode: order.postalCode,
      },
      paymentMethod: order.paymentMethod,
      items: (order.items ?? []).map((item) => ({
        id: item.id,
        productId: item.productId,
        name: item.name,
        category: item.category,
        price: Number(item.price),
        quantity: item.quantity,
        size: item.size ?? null,
      })),
      subtotal: Number(order.subtotal),
      shipping: Number(order.shipping),
      total: Number(order.total),
      status: order.status,
      createdAt:
        order.createdAt instanceof Date ? order.createdAt.toISOString() : order.createdAt,
    };
  }
}