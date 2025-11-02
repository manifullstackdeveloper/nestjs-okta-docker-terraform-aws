import { ApiProperty } from '@nestjs/swagger';

/**
 * User Response DTO
 * 
 * Data Transfer Object for user responses.
 * Excludes sensitive fields and formats the response structure.
 */
export class UserResponseDto {
  @ApiProperty({ description: 'User ID', example: '507f1f77bcf86cd799439011' })
  id: string;

  @ApiProperty({ description: 'User email address', example: 'user@example.com' })
  email: string;

  @ApiProperty({ description: 'User full name', example: 'John Doe' })
  name: string;

  @ApiProperty({ description: 'User phone number', required: false, example: '+1234567890' })
  phone?: string;

  @ApiProperty({ description: 'User status', example: 'active' })
  status: string;

  @ApiProperty({ description: 'User creation timestamp' })
  createdAt: Date;

  @ApiProperty({ description: 'User last update timestamp' })
  updatedAt: Date;
}

