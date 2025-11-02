import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, FindOptionsWhere } from 'typeorm';
import { Product } from '../entities/product.entity';
import { CreateProductDto } from '../dto/create-product.dto';
import { UpdateProductDto } from '../dto/update-product.dto';

/**
 * Products Repository
 * 
 * Data access layer for Product entity.
 * Implements repository pattern to separate data access logic from business logic.
 * 
 * This repository handles all PostgreSQL operations for products using TypeORM.
 */
@Injectable()
export class ProductsRepository {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  /**
   * Create a new product
   */
  async create(createProductDto: CreateProductDto): Promise<Product> {
    const product = this.productRepository.create(createProductDto);
    return this.productRepository.save(product);
  }

  /**
   * Find all products with optional filters
   */
  async findAll(filter?: { status?: string }): Promise<Product[]> {
    const where: FindOptionsWhere<Product> = filter || {};
    return this.productRepository.find({ where });
  }

  /**
   * Find a product by ID
   */
  async findById(id: number): Promise<Product | null> {
    return this.productRepository.findOne({ where: { id } });
  }

  /**
   * Find a product by SKU
   */
  async findBySku(sku: string): Promise<Product | null> {
    return this.productRepository.findOne({ where: { sku } });
  }

  /**
   * Update a product by ID
   */
  async update(id: number, updateProductDto: UpdateProductDto): Promise<Product | null> {
    await this.productRepository.update(id, updateProductDto);
    return this.findById(id);
  }

  /**
   * Delete a product by ID
   */
  async delete(id: number): Promise<void> {
    await this.productRepository.delete(id);
  }

  /**
   * Count products matching filter
   */
  async count(filter?: { status?: string }): Promise<number> {
    const where: FindOptionsWhere<Product> = filter || {};
    return this.productRepository.count({ where });
  }
}

