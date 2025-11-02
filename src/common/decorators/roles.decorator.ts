import { SetMetadata } from '@nestjs/common';

/**
 * Roles Decorator
 * 
 * Used for role-based access control (RBAC).
 * Assigns required roles to a route handler.
 * 
 * @param roles - Array of role names that are allowed to access this route
 * 
 * @example
 * ```typescript
 * @Roles('admin', 'manager')
 * @Get('users')
 * getUsers() {
 *   return this.usersService.findAll();
 * }
 * ```
 */
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

