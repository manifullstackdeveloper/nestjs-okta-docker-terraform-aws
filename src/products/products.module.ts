import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProductsController } from './products.controller';
import { ProductsService } from './products.service';
import { ProductsRepository } from './repositories/products.repository';
import { Product } from './entities/product.entity';
import { PostgresDatabaseModule } from '@/database/postgres/postgres.config';

/**
 * Products Module
 * 
 * Module for product management with PostgreSQL.
 * 
 * Components:
 * - ProductsController: REST API endpoints
 * - ProductsService: Business logic
 * - ProductsRepository: Data access layer
 * - Product entity: PostgreSQL entity
 */
@Module({
  imports: [
    PostgresDatabaseModule,
    TypeOrmModule.forFeature([Product]),
  ],
  controllers: [ProductsController],
  providers: [ProductsService, ProductsRepository],
  exports: [ProductsService],
})
export class ProductsModule {}

