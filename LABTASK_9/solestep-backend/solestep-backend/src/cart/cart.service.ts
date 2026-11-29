import { Injectable, NotFoundException } from '@nestjs/common';
import { flowLog } from '../common/utils/flow-logger';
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
  // one cart per user: userId -> items
  private carts = new Map<number, CartItem[]>();
  private idCounter = 1;
  private readonly shipping = 10;

  constructor(private readonly productsService: ProductsService) {}

  getCart(userId: number) {
    flowLog('6 SERVICE', `CartService.getCart(user #${userId})`);
    return this.itemsOf(userId);
  }

  addToCart(userId: number, data: AddToCartDto) {
    flowLog('6 SERVICE', `CartService.addToCart(user #${userId}, product ${data.productId})`);
    const product = this.productsService.getProductById(data.productId); // 404 if it does not exist
    const quantity = data.quantity ?? 1;
    const size = data.size ?? null;
    const items = this.itemsOf(userId);

    // same product + same size -> increase the quantity instead of adding a duplicate row
    const existing = items.find((item) => item.productId === product.id && item.size === size);
    if (existing) {
      existing.quantity += quantity;
      return existing;
    }

    const item: CartItem = {
      id: this.idCounter++,
      productId: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
      quantity,
      size,
    };
    items.push(item);
    return item;
  }

  updateItem(userId: number, id: number, data: UpdateCartItemDto) {
    flowLog('6 SERVICE', `CartService.updateItem(user #${userId}, item ${id})`);
    const item = this.findItem(userId, id);
    if (data.quantity !== undefined) item.quantity = data.quantity;
    if (data.size !== undefined) item.size = data.size;
    return item;
  }

  removeItem(userId: number, id: number) {
    flowLog('6 SERVICE', `CartService.removeItem(user #${userId}, item ${id})`);
    this.findItem(userId, id);
    this.carts.set(userId, this.itemsOf(userId).filter((item) => item.id !== id));
    return { message: 'Cart item removed successfully' };
  }

  clearCart(userId: number) {
    flowLog('6 SERVICE', `CartService.clearCart(user #${userId})`);
    this.carts.set(userId, []);
    return { message: 'Cart emptied successfully' };
  }

  getSummary(userId: number) {
    const items = this.itemsOf(userId);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = items.length ? this.shipping : 0;
    return {
      items,
      subtotal: Number(subtotal.toFixed(2)),
      shipping,
      total: Number((subtotal + shipping).toFixed(2)),
    };
  }

  private itemsOf(userId: number): CartItem[] {
    if (!this.carts.has(userId)) this.carts.set(userId, []);
    return this.carts.get(userId);
  }

  // looks only inside this user's cart, so one user can never touch another user's items
  private findItem(userId: number, id: number): CartItem {
    const item = this.itemsOf(userId).find((entry) => entry.id === id);
    if (!item) throw new NotFoundException('Cart item not found');
    return item;
  }
}
