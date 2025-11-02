import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Transform Interceptor
 * 
 * Transforms all successful HTTP responses to a consistent format.
 * Wraps response data in a standard structure:
 * {
 *   success: true,
 *   data: <response_data>,
 *   timestamp: <ISO_timestamp>
 * }
 * 
 * This ensures all API responses follow the same structure for easier
 * client-side handling.
 */
export interface Response<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}

