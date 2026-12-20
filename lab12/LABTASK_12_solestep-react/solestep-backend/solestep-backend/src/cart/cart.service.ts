import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { flowLog } from '../common/utils/flow-logger';
import { CartItemEntity } from '../database/entities/cart-item.entity';
import { ProductsService } from '../products/products.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

export interface CartItem {
  id: number;
  productId: number;
  name: string;
  category: string;
  price: number;
  quantity: number;
  size: number | null;
}

@Injectable()
export class CartService {
  private readonly shipping = 10;

  constructor(
    @InjectRepository(CartItemEntity)
    private readonly cartRepo: Repository<CartItemEntity>,
    private readonly productsService: ProductsService,
  ) {}

  async getCart(userId: number): Promise<CartItem[]> {
    flowLog('6 SERVICE', `CartService.getCart(user #${userId})`);
    const rows = await this.cartRepo.find({
      where: { userId },
      relations: { product: true },
      order: { id: 'ASC' },
    });
    return rows.map((row) => this.toCartItem(row));
  }

  async addToCart(userId: number, data: AddToCartDto): Promise<CartItem> {
    flowLog('6 SERVICE', `CartService.addToCart(user #${userId}, product ${data.productId})`);
    const product = await this.productsService.getProductById(data.productId); // 404 if it does not exist
    const quantity = data.quantity ?? 1;
    const size = data.size ?? null;

    // same product + same size -> increase the quantity instead of adding a duplicate row
    const existing = await this.cartRepo.findOne({
      where: {
        userId,
        productId: product.id,
        size: size === null ? undefined : size,
      },
      relations: { product: true },
    });

    if (existing && existing.size === size) {
      existing.quantity += quantity;
      const saved = await this.cartRepo.save(existing);
      saved.product = product;
      return this.toCartItem(saved);
    }

    const entity = this.cartRepo.create({
      userId,
      productId: product.id,
      quantity,
      size,
    });
    const saved = await this.cartRepo.save(entity);
    saved.product = product;
    return this.toCartItem(saved);
  }

  async updateItem(userId: number, id: number, data: UpdateCartItemDto): Promise<CartItem> {
    flowLog('6 SERVICE', `CartService.updateItem(user #${userId}, item ${id})`);
    const item = await this.findItemEntity(userId, id);
    if (data.quantity !== undefined) item.quantity = data.quantity;
    if (data.size !== undefined) item.size = data.size;
    const saved = await this.cartRepo.save(item);
    return this.toCartItem(saved);
  }

  async removeItem(userId: number, id: number) {
    flowLog('6 SERVICE', `CartService.removeItem(user #${userId}, item ${id})`);
    const item = await this.findItemEntity(userId, id);
    await this.cartRepo.remove(item);
    return { message: 'Cart item removed successfully' };
  }

  async clearCart(userId: number) {
    flowLog('6 SERVICE', `CartService.clearCart(user #${userId})`);
    await this.cartRepo.delete({ userId });
    return { message: 'Cart emptied successfully' };
  }

  async getSummary(userId: number) {
    const items = await this.getCart(userId);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = items.length ? this.shipping : 0;
    return {
      items,
      subtotal: Number(subtotal.toFixed(2)),
      shipping,
      total: Number((subtotal + shipping).toFixed(2)),
    };
  }

  // looks only inside this user's cart, so one user can never touch another user's items
  private async findItemEntity(userId: number, id: number): Promise<CartItemEntity> {
    const item = await this.cartRepo.findOne({
      where: { id, userId },
      relations: { product: true },
    });
    if (!item) throw new NotFoundException('Cart item not found');
    return item;
  }

  private toCartItem(row: CartItemEntity): CartItem {
    return {
      id: row.id,
      productId: row.productId,
      name: row.product.name,
      category: row.product.category,
      price: Number(row.product.price),
      quantity: row.quantity,
      size: row.size ?? null,
    };
  }
}