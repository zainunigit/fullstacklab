import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { Public } from '../common/decorators/public.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { CategoryPipe } from '../common/pipes/category.pipe';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { flowLog } from '../common/utils/flow-logger';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductsService } from './products.service';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Public()
  @Get()
  getAllProducts() {
    flowLog('5 CONTROLLER', 'ProductsController.getAllProducts()');
    return this.productsService.getAllProducts();
  }

  @Public()
  @Get('category/:category')
  getProductsByCategory(@Param('category', CategoryPipe) category: string) {
    flowLog('5 CONTROLLER', 'ProductsController.getProductsByCategory()');
    return this.productsService.getProductsByCategory(category);
  }

  @Public()
  @Get(':id')
  getProductById(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'ProductsController.getProductById()');
    return this.productsService.getProductById(id);
  }

  @Roles(Role.Admin)
  @Post()
  addProduct(@Body() product: CreateProductDto) {
    flowLog('5 CONTROLLER', 'ProductsController.addProduct()');
    return this.productsService.addProduct(product);
  }

  @Roles(Role.Admin)
  @Patch(':id')
  updateProduct(@Param('id', ParseIdPipe) id: number, @Body() product: UpdateProductDto) {
    flowLog('5 CONTROLLER', 'ProductsController.updateProduct()');
    return this.productsService.updateProduct(id, product);
  }

  @Roles(Role.Admin)
  @Delete(':id')
  deleteProduct(@Param('id', ParseIdPipe) id: number) {
    flowLog('5 CONTROLLER', 'ProductsController.deleteProduct()');
    return this.productsService.deleteProduct(id);
  }
}
