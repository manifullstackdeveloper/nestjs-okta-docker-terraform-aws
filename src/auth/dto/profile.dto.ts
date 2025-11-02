import { ApiProperty } from '@nestjs/swagger';

/**
 * Profile DTO
 * 
 * Response DTO for user profile information extracted from JWT token.
 */
export class ProfileDto {
  @ApiProperty({ description: 'User ID (subject from JWT)' })
  id: string;

  @ApiProperty({ description: 'User email address' })
  email: string;

  @ApiProperty({ description: 'User full name', required: false })
  name?: string;

  @ApiProperty({ description: 'User groups', type: [String], required: false })
  groups?: string[];

  @ApiProperty({ description: 'User roles', type: [String], required: false })
  roles?: string[];

  // Index signature for additional JWT claims (cannot have decorator)
  [key: string]: any;
}

