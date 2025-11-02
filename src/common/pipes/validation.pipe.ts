import {
  PipeTransform,
  Injectable,
  ArgumentMetadata,
  BadRequestException,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';

/**
 * Validation Pipe
 * 
 * Validates incoming request data against DTOs using class-validator.
 * Automatically transforms plain objects to DTO instances.
 * 
 * This pipe ensures that all request data meets the validation rules
 * defined in DTO classes before reaching the controller.
 * 
 * @example
 * ```typescript
 * @Post()
 * @UsePipes(ValidationPipe)
 * create(@Body() createDto: CreateUserDto) {
 *   return this.usersService.create(createDto);
 * }
 * ```
 */
@Injectable()
export class ValidationPipe implements PipeTransform<any> {
  async transform(value: any, { metatype }: ArgumentMetadata) {
    if (!metatype || !this.toValidate(metatype)) {
      return value;
    }

    // Transform plain object to class instance
    const object = plainToInstance(metatype, value);

    // Validate the object
    const errors = await validate(object, {
      whitelist: true, // Strip properties that don't have decorators
      forbidNonWhitelisted: true, // Throw error if non-whitelisted properties are present
      transform: true, // Automatically transform primitive types
    });

    if (errors.length > 0) {
      // Format validation errors for client
      const formattedErrors = errors.map((error) => ({
        property: error.property,
        constraints: error.constraints,
      }));

      throw new BadRequestException({
        message: 'Validation failed',
        errors: formattedErrors,
      });
    }

    return object;
  }

  /**
   * Check if the metatype is a class that should be validated
   */
  private toValidate(metatype: Function): boolean {
    const types: Function[] = [String, Boolean, Number, Array, Object];
    return !types.includes(metatype);
  }
}

