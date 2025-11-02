import { PartialType } from '@nestjs/swagger';
import { CreateUserDto } from './create-user.dto';

/**
 * Update User DTO
 * 
 * Data Transfer Object for updating an existing user.
 * Extends CreateUserDto with all fields optional using PartialType.
 * 
 * This allows partial updates - only provided fields will be updated.
 */
export class UpdateUserDto extends PartialType(CreateUserDto) {}

