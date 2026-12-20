import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { flowLog } from '../common/utils/flow-logger';
import { CartService } from './cart.service';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

// No @Public() here: every cart route needs a logged-in user, and each user only ever sees their own cart.
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  getCart(@CurrentUser('id') userId: number) {
    flowLog('5 CONTROLLER', 'CartController.getCart()');
    return this.cartService.getCart(userId);
  }

  @Get('summary')
  getSummary(@CurrentUser('id') userId: number) {
    flowLog('5 CONTROLLER', 'CartController.getSummary()');
    return this.cartService.getSummary(userId);
  }

  @Post('items')
  addToCart(@CurrentUser('id') userId: number, @Body() item: AddToCartDto) {
    flowLog('5 CONTROLLER', 'CartController.addToCart()');
    return this.cartService.addToCart(userId, item);
  }

  @Patch('items/:id')
  updateItem(@CurrentUser('id') userId: number, @Param('id', ParseIdPipe) id: number, @Body() data: UpdateCartItemDto) {
    flowLog('5 CONTROLLER', 'CartController.updateItem()');
    return this.cartService.updateItem(userId, id, data);
  }

  @Delete('items/:id')
  removeItem(@CurrentUser('id') userId: number, @Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'CartController.removeItem()');
    return this.cartService.removeItem(userId, id);
  }

  @Delete()
  clearCart(@CurrentUser('id') userId: number) {
    flowLog('5 CONTROLLER', 'CartController.clearCart()');
    return this.cartService.clearCart(userId);
  }
}
