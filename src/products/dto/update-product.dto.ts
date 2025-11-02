import { PartialType } from '@nestjs/swagger';
import { CreateProductDto } from './create-product.dto';

/**
 * Update Product DTO
 * 
 * Data Transfer Object for updating an existing product.
 * Extends CreateProductDto with all fields optional using PartialType.
 * 
 * This allows partial updates - only provided fields will be updated.
 */
export class UpdateProductDto extends PartialType(CreateProductDto) {}

