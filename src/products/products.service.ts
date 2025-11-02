import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { ProductsRepository } from './repositories/products.repository';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductResponseDto } from './dto/product-response.dto';
import { Product } from './entities/product.entity';

/**
 * Products Service
 * 
 * Business logic layer for product operations.
 * Handles validation, business rules, and data transformation.
 */
@Injectable()
export class ProductsService {
  constructor(private readonly productsRepository: ProductsRepository) {}

  /**
   * Create a new product
   * @param createProductDto - Product creation data
   * @returns Created product
   * @throws ConflictException if product with SKU already exists
   */
  async create(createProductDto: CreateProductDto): Promise<ProductResponseDto> {
    // Check if product with SKU already exists
    const existingProduct = await this.productsRepository.findBySku(
      createProductDto.sku,
    );
    if (existingProduct) {
      throw new ConflictException(
        `Product with SKU ${createProductDto.sku} already exists`,
      );
    }

    const product = await this.productsRepository.create(createProductDto);
    return this.toResponseDto(product);
  }

  /**
   * Find all products
   * @param status - Optional filter by status
   * @returns Array of products
   */
  async findAll(status?: string): Promise<ProductResponseDto[]> {
    const filter = status ? { status } : undefined;
    const products = await this.productsRepository.findAll(filter);
    return products.map((product) => this.toResponseDto(product));
  }

  /**
   * Find a product by ID
   * @param id - Product ID
   * @returns Product
   * @throws NotFoundException if product not found
   */
  async findOne(id: number): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }
    return this.toResponseDto(product);
  }

  /**
   * Update a product
   * @param id - Product ID
   * @param updateProductDto - Product update data
   * @returns Updated product
   * @throws NotFoundException if product not found
   */
  async update(
    id: number,
    updateProductDto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    // Check if product exists
    const existingProduct = await this.productsRepository.findById(id);
    if (!existingProduct) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    // Check if SKU is being updated and already exists
    if (updateProductDto.sku && updateProductDto.sku !== existingProduct.sku) {
      const productWithSku = await this.productsRepository.findBySku(
        updateProductDto.sku,
      );
      if (productWithSku) {
        throw new ConflictException(
          `Product with SKU ${updateProductDto.sku} already exists`,
        );
      }
    }

    const updatedProduct = await this.productsRepository.update(
      id,
      updateProductDto,
    );
    return this.toResponseDto(updatedProduct!);
  }

  /**
   * Delete a product
   * @param id - Product ID
   * @returns Deleted product
   * @throws NotFoundException if product not found
   */
  async remove(id: number): Promise<ProductResponseDto> {
    const product = await this.productsRepository.findById(id);
    if (!product) {
      throw new NotFoundException(`Product with ID ${id} not found`);
    }

    await this.productsRepository.delete(id);
    return this.toResponseDto(product);
  }

  /**
   * Transform Product to ProductResponseDto
   */
  private toResponseDto(product: Product): ProductResponseDto {
    return {
      id: product.id,
      name: product.name,
      description: product.description,
      price: Number(product.price), // Convert decimal to number
      sku: product.sku,
      stock: product.stock,
      status: product.status,
      createdAt: product.createdAt,
      updatedAt: product.updatedAt,
    };
  }
}

