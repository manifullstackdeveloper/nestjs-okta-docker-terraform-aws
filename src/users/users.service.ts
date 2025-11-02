import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { UsersRepository } from './repositories/users.repository';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserResponseDto } from './dto/user-response.dto';
import { UserDocument } from './entities/user.entity';

/**
 * Users Service
 * 
 * Business logic layer for user operations.
 * Handles validation, business rules, and data transformation.
 */
@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  /**
   * Create a new user
   * @param createUserDto - User creation data
   * @returns Created user
   * @throws ConflictException if user with email already exists
   */
  async create(createUserDto: CreateUserDto): Promise<UserResponseDto> {
    // Check if user with email already exists
    const existingUser = await this.usersRepository.findByEmail(
      createUserDto.email,
    );
    if (existingUser) {
      throw new ConflictException(
        `User with email ${createUserDto.email} already exists`,
      );
    }

    const user = await this.usersRepository.create(createUserDto);
    return this.toResponseDto(user);
  }

  /**
   * Find all users
   * @param status - Optional filter by status
   * @returns Array of users
   */
  async findAll(status?: string): Promise<UserResponseDto[]> {
    const filter = status ? { status } : undefined;
    const users = await this.usersRepository.findAll(filter);
    return users.map((user) => this.toResponseDto(user));
  }

  /**
   * Find a user by ID
   * @param id - User ID
   * @returns User
   * @throws NotFoundException if user not found
   */
  async findOne(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }
    return this.toResponseDto(user);
  }

  /**
   * Update a user
   * @param id - User ID
   * @param updateUserDto - User update data
   * @returns Updated user
   * @throws NotFoundException if user not found
   */
  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<UserResponseDto> {
    // Check if user exists
    const existingUser = await this.usersRepository.findById(id);
    if (!existingUser) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // Check if email is being updated and already exists
    if (updateUserDto.email && updateUserDto.email !== existingUser.email) {
      const userWithEmail = await this.usersRepository.findByEmail(
        updateUserDto.email,
      );
      if (userWithEmail) {
        throw new ConflictException(
          `User with email ${updateUserDto.email} already exists`,
        );
      }
    }

    const updatedUser = await this.usersRepository.update(id, updateUserDto);
    return this.toResponseDto(updatedUser!);
  }

  /**
   * Delete a user
   * @param id - User ID
   * @returns Deleted user
   * @throws NotFoundException if user not found
   */
  async remove(id: string): Promise<UserResponseDto> {
    const user = await this.usersRepository.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    await this.usersRepository.delete(id);
    return this.toResponseDto(user);
  }

  /**
   * Transform UserDocument to UserResponseDto
   */
  private toResponseDto(user: UserDocument): UserResponseDto {
    return {
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      phone: user.phone,
      status: user.status,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }
}

