import { ApiProperty } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsEnum,
  Min,
  MaxLength,
  MinLength,
} from 'class-validator';

/**
 * Create Product DTO
 * 
 * Data Transfer Object for creating a new product.
 * All validation rules are enforced using class-validator decorators.
 */
export class CreateProductDto {
  @ApiProperty({
    description: 'Product name',
    example: 'Laptop',
    minLength: 2,
    maxLength: 255,
  })
  @IsString({ message: 'Name must be a string' })
  @IsNotEmpty({ message: 'Name is required' })
  @MinLength(2, { message: 'Name must be at least 2 characters long' })
  @MaxLength(255, { message: 'Name must not exceed 255 characters' })
  name: string;

  @ApiProperty({
    description: 'Product description',
    example: 'High-performance laptop',
    required: false,
  })
  @IsOptional()
  @IsString({ message: 'Description must be a string' })
  description?: string;

  @ApiProperty({
    description: 'Product price',
    example: 999.99,
    minimum: 0,
  })
  @IsNumber({ maxDecimalPlaces: 2 }, { message: 'Price must be a number with max 2 decimal places' })
  @IsNotEmpty({ message: 'Price is required' })
  @Min(0, { message: 'Price must be greater than or equal to 0' })
  price: number;

  @ApiProperty({
    description: 'Product SKU (Stock Keeping Unit)',
    example: 'LAP-001',
    maxLength: 100,
  })
  @IsString({ message: 'SKU must be a string' })
  @IsNotEmpty({ message: 'SKU is required' })
  @MaxLength(100, { message: 'SKU must not exceed 100 characters' })
  sku: string;

  @ApiProperty({
    description: 'Product stock quantity',
    example: 50,
    default: 0,
    minimum: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber({}, { message: 'Stock must be a number' })
  @Min(0, { message: 'Stock must be greater than or equal to 0' })
  stock?: number;

  @ApiProperty({
    description: 'Product status',
    enum: ['active', 'inactive', 'discontinued'],
    default: 'active',
    required: false,
  })
  @IsOptional()
  @IsEnum(['active', 'inactive', 'discontinued'], {
    message: 'Status must be one of: active, inactive, discontinued',
  })
  status?: string;
}

