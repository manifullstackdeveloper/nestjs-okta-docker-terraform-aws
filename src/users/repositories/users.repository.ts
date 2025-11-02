import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../entities/user.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

/**
 * Users Repository
 * 
 * Data access layer for User entity.
 * Implements repository pattern to separate data access logic from business logic.
 * 
 * This repository handles all MongoDB operations for users.
 */
@Injectable()
export class UsersRepository {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  /**
   * Create a new user
   */
  async create(createUserDto: CreateUserDto): Promise<UserDocument> {
    const user = new this.userModel(createUserDto);
    return user.save();
  }

  /**
   * Find all users with optional filters
   */
  async findAll(filter?: { status?: string }): Promise<UserDocument[]> {
    const query = filter ? this.userModel.find(filter) : this.userModel.find();
    return query.exec();
  }

  /**
   * Find a user by ID
   */
  async findById(id: string): Promise<UserDocument | null> {
    return this.userModel.findById(id).exec();
  }

  /**
   * Find a user by email
   */
  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userModel.findOne({ email: email.toLowerCase() }).exec();
  }

  /**
   * Update a user by ID
   */
  async update(id: string, updateUserDto: UpdateUserDto): Promise<UserDocument | null> {
    return this.userModel
      .findByIdAndUpdate(id, updateUserDto, { new: true })
      .exec();
  }

  /**
   * Delete a user by ID
   */
  async delete(id: string): Promise<UserDocument | null> {
    return this.userModel.findByIdAndDelete(id).exec();
  }

  /**
   * Count users matching filter
   */
  async count(filter?: { status?: string }): Promise<number> {
    const query = filter ? this.userModel.countDocuments(filter) : this.userModel.countDocuments();
    return query.exec();
  }
}

