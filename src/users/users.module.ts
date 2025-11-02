import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UsersRepository } from './repositories/users.repository';
import { User, UserSchema } from './entities/user.entity';
import { DatabaseModule } from '@/database/mongo/mongo.config';

/**
 * Users Module
 * 
 * Module for user management with MongoDB.
 * 
 * Components:
 * - UsersController: REST API endpoints
 * - UsersService: Business logic
 * - UsersRepository: Data access layer
 * - User entity: MongoDB schema
 */
@Module({
  imports: [
    DatabaseModule,
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
  ],
  controllers: [UsersController],
  providers: [UsersService, UsersRepository],
  exports: [UsersService],
})
export class UsersModule {}

