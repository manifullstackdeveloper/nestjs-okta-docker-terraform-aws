import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';

/**
 * Product Entity (PostgreSQL)
 * 
 * Defines the Product model for PostgreSQL using TypeORM.
 * This entity represents a product in the system.
 */
@Entity('products')
export class Product {
  @ApiProperty({ description: 'Product ID', example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Product name', example: 'Laptop' })
  @Column({ type: 'varchar', length: 255, nullable: false })
  name: string;

  @ApiProperty({ description: 'Product description', example: 'High-performance laptop' })
  @Column({ type: 'text', nullable: true })
  description?: string;

  @ApiProperty({ description: 'Product price', example: 999.99 })
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: false })
  price: number;

  @ApiProperty({ description: 'Product SKU', example: 'LAP-001' })
  @Column({ type: 'varchar', length: 100, unique: true, nullable: false })
  sku: string;

  @ApiProperty({ description: 'Product stock quantity', example: 50 })
  @Column({ type: 'int', default: 0 })
  stock: number;

  @ApiProperty({ description: 'Product status', example: 'active' })
  @Column({
    type: 'varchar',
    length: 20,
    default: 'active',
    enum: ['active', 'inactive', 'discontinued'],
  })
  status: string;

  @ApiProperty({ description: 'Product creation timestamp' })
  @CreateDateColumn()
  createdAt: Date;

  @ApiProperty({ description: 'Product last update timestamp' })
  @UpdateDateColumn()
  updatedAt: Date;
}

