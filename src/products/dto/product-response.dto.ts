import { ApiProperty } from '@nestjs/swagger';

/**
 * Product Response DTO
 * 
 * Data Transfer Object for product responses.
 * Formats the response structure for API consumers.
 */
export class ProductResponseDto {
  @ApiProperty({ description: 'Product ID', example: 1 })
  id: number;

  @ApiProperty({ description: 'Product name', example: 'Laptop' })
  name: string;

  @ApiProperty({ description: 'Product description', example: 'High-performance laptop' })
  description?: string;

  @ApiProperty({ description: 'Product price', example: 999.99 })
  price: number;

  @ApiProperty({ description: 'Product SKU', example: 'LAP-001' })
  sku: string;

  @ApiProperty({ description: 'Product stock quantity', example: 50 })
  stock: number;

  @ApiProperty({ description: 'Product status', example: 'active' })
  status: string;

  @ApiProperty({ description: 'Product creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'Product last update timestamp' })
  updatedAt: Date;
}

