import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

/**
 * User Entity (MongoDB Schema)
 * 
 * Defines the User model for MongoDB using Mongoose.
 * This entity represents a user in the system.
 */
export type UserDocument = User & Document;

@Schema({
  timestamps: true, // Automatically adds createdAt and updatedAt fields
  collection: 'users',
})
export class User {
  @ApiProperty({ description: 'User ID', example: '507f1f77bcf86cd799439011' })
  _id?: string;

  @ApiProperty({ description: 'User email address', example: 'user@example.com' })
  @Prop({ required: true, unique: true, lowercase: true, trim: true })
  email: string;

  @ApiProperty({ description: 'User full name', example: 'John Doe' })
  @Prop({ required: true, trim: true })
  name: string;

  @ApiProperty({ description: 'User phone number', required: false, example: '+1234567890' })
  @Prop({ trim: true })
  phone?: string;

  @ApiProperty({ description: 'User status', example: 'active' })
  @Prop({ default: 'active', enum: ['active', 'inactive', 'suspended'] })
  status: string;

  @ApiProperty({ description: 'User creation timestamp' })
  createdAt?: Date;

  @ApiProperty({ description: 'User last update timestamp' })
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Create indexes for better query performance
UserSchema.index({ email: 1 });
UserSchema.index({ status: 1 });

