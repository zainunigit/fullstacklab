import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { flowLog } from '../common/utils/flow-logger';
import { ProductEntity } from '../database/entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(ProductEntity)
    private readonly productsRepo: Repository<ProductEntity>,
  ) {}

  async getAllProducts() {
    flowLog('6 SERVICE', 'ProductsService.getAllProducts()');
    return this.productsRepo.find({ order: { id: 'ASC' } });
  }

  async getProductById(id: number) {
    flowLog('6 SERVICE', `ProductsService.getProductById(${id})`);
    const product = await this.productsRepo.findOneBy({ id });
    if (!product) throw new NotFoundException('Product not found');
    return product;
  }

  async getProductsByCategory(category: string) {
    flowLog('6 SERVICE', `ProductsService.getProductsByCategory(${category})`);
    return this.productsRepo
      .createQueryBuilder('product')
      .where('LOWER(product.category) = LOWER(:category)', { category })
      .orderBy('product.id', 'ASC')
      .getMany();
  }

  async addProduct(data: CreateProductDto) {
    flowLog('6 SERVICE', `ProductsService.addProduct(${data.name})`);
    const product = this.productsRepo.create(data);
    return this.productsRepo.save(product);
  }

  async updateProduct(id: number, data: UpdateProductDto) {
    flowLog('6 SERVICE', `ProductsService.updateProduct(${id})`);
    const product = await this.getProductById(id);
    Object.assign(product, this.definedOnly(data), { id });
    return this.productsRepo.save(product);
  }

  async deleteProduct(id: number) {
    flowLog('6 SERVICE', `ProductsService.deleteProduct(${id})`);
    const product = await this.getProductById(id);
    await this.productsRepo.remove(product);
    return { message: 'Product deleted successfully' };
  }

  private definedOnly(data: object) {
    return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
  }
}