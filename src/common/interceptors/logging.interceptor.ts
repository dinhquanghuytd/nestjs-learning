import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

/**
 * Logging Interceptor - AOP (Aspect Oriented Programming) pattern
 * 
 * TypeScript & NestJS Advanced Concepts:
 * - Interface implementation: NestInterceptor
 * - Generic types: Observable<T>
 * - RxJS operators: tap, catchError
 * - Error handling with type safety
 * - Performance monitoring
 * - Request/Response logging
 * - Execution time measurement
 */

interface ILogData {
  method: string;
  url: string;
  userAgent?: string;
  ip: string;
  userId?: string;
  statusCode?: number;
  responseTime: number;
  responseSize?: number;
  error?: {
    message: string;
    stack?: string;
    name: string;
  };
}

@Injectable()
export class LoggingInterceptor implements NestInterceptor<any, any> {
  private readonly logger = new Logger(LoggingInterceptor.name);

  /**
   * Main intercept method - called before and after route handler
   * 
   * @param context ExecutionContext containing request information
   * @param next CallHandler for continuing execution chain
   * @returns Observable with logging side effects
   */
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = Date.now();
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    // Extract request information
    const { method, url, headers, ip } = request;
    const userAgent = headers['user-agent'];
    const userId = (request as any).user?.sub; // From auth guard

    // Create base log data
    const logData: Partial<ILogData> = {
      method,
      url,
      userAgent,
      ip: ip || headers['x-forwarded-for'] as string || 'unknown',
      userId,
    };

    // Log incoming request
    this.logRequest(logData as ILogData);

    return next.handle().pipe(
      // Log successful response
      tap((data: any) => {
        const responseTime = Date.now() - startTime;
        const statusCode = response.statusCode;
        
        const completeLogData: ILogData = {
          ...logData,
          statusCode,
          responseTime,
          responseSize: this.calculateResponseSize(data),
        } as ILogData;

        this.logResponse(completeLogData);
      }),

      // Log errors
      catchError((error: any) => {
        const responseTime = Date.now() - startTime;
        
        const errorLogData: ILogData = {
          ...logData,
          statusCode: error.status || 500,
          responseTime,
          error: {
            message: error.message || 'Unknown error',
            name: error.name || 'Error',
            stack: error.stack,
          },
        } as ILogData;

        this.logError(errorLogData);
        
        // Re-throw error to continue error handling chain
        throw error;
      }),
    );
  }

  /**
   * Log incoming HTTP request
   * Structured logging with consistent format
   */
  private logRequest(logData: ILogData): void {
    const { method, url, userAgent, ip, userId } = logData;
    
    const logMessage = `→ ${method} ${url}`;
    const logContext = {
      type: 'REQUEST',
      method,
      url,
      ip,
      userAgent: userAgent?.substring(0, 100), // Truncate long user agents
      userId,
      timestamp: new Date().toISOString(),
    };

    this.logger.log(`${logMessage} - ${JSON.stringify(logContext)}`);
  }

  /**
   * Log successful HTTP response
   * Include performance metrics
   */
  private logResponse(logData: ILogData): void {
    const { method, url, statusCode, responseTime, responseSize, userId } = logData;
    
    const logMessage = `← ${method} ${url} ${statusCode} ${responseTime}ms`;
    const logContext = {
      type: 'RESPONSE',
      method,
      url,
      statusCode,
      responseTime,
      responseSize,
      userId,
      timestamp: new Date().toISOString(),
    };

    // Different log levels based on response time
    if (responseTime > 1000) {
      this.logger.warn(`SLOW ${logMessage} - ${JSON.stringify(logContext)}`);
    } else if (responseTime > 500) {
      this.logger.log(`${logMessage} - ${JSON.stringify(logContext)}`);
    } else {
      this.logger.verbose(`${logMessage} - ${JSON.stringify(logContext)}`);
    }
  }

  /**
   * Log HTTP errors with detailed information
   * Error tracking and debugging support
   */
  private logError(logData: ILogData): void {
    const { method, url, statusCode, responseTime, error, userId } = logData;
    
    const logMessage = `✗ ${method} ${url} ${statusCode} ${responseTime}ms - ${error?.message}`;
    const logContext = {
      type: 'ERROR',
      method,
      url,
      statusCode,
      responseTime,
      userId,
      error: {
        message: error?.message,
        name: error?.name,
        // Only include stack trace in development
        ...(process.env.NODE_ENV !== 'production' && { stack: error?.stack }),
      },
      timestamp: new Date().toISOString(),
    };

    this.logger.error(`${logMessage} - ${JSON.stringify(logContext)}`);
  }

  /**
   * Calculate approximate response size
   * Performance monitoring helper
   */
  private calculateResponseSize(data: any): number {
    if (!data) return 0;
    
    try {
      if (typeof data === 'string') {
        return Buffer.byteLength(data, 'utf8');
      }
      
      if (typeof data === 'object') {
        return Buffer.byteLength(JSON.stringify(data), 'utf8');
      }
      
      return 0;
    } catch {
      return 0;
    }
  }
}

/**
 * Performance Interceptor - Specialized for performance monitoring
 * Can be used alongside LoggingInterceptor for detailed metrics
 */
@Injectable()
export class PerformanceInterceptor implements NestInterceptor {
  private readonly logger = new Logger(PerformanceInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const startTime = process.hrtime.bigint();
    const request = context.switchToHttp().getRequest<Request>();
    const { method, url } = request;

    return next.handle().pipe(
      tap(() => {
        const endTime = process.hrtime.bigint();
        const executionTime = Number(endTime - startTime) / 1_000_000; // Convert to milliseconds

        // Log performance metrics
        const performanceData = {
          method,
          url,
          executionTime: Math.round(executionTime * 100) / 100, // Round to 2 decimal places
          memoryUsage: this.getMemoryUsage(),
          timestamp: new Date().toISOString(),
        };

        if (executionTime > 100) {
          this.logger.warn(`SLOW EXECUTION: ${JSON.stringify(performanceData)}`);
        } else {
          this.logger.debug(`PERFORMANCE: ${JSON.stringify(performanceData)}`);
        }
      })
    );
  }

  /**
   * Get current memory usage statistics
   */
  private getMemoryUsage(): {
    rss: string;
    heapTotal: string;
    heapUsed: string;
    external: string;
  } {
    const usage = process.memoryUsage();
    
    return {
      rss: this.formatBytes(usage.rss),
      heapTotal: this.formatBytes(usage.heapTotal),
      heapUsed: this.formatBytes(usage.heapUsed),
      external: this.formatBytes(usage.external),
    };
  }

  /**
   * Format bytes to human readable format
   */
  private formatBytes(bytes: number): string {
    const sizes = ['B', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 B';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    const formattedBytes = (bytes / Math.pow(1024, i)).toFixed(1);
    
    return `${formattedBytes} ${sizes[i]}`;
  }
}

/**
 * Cache Interceptor for API responses
 * Demonstrates custom caching logic with TypeScript
 */
@Injectable()
export class ApiCacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ApiCacheInterceptor.name);
  private readonly cache = new Map<string, { data: any; timestamp: number; ttl: number }>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const cacheKey = this.generateCacheKey(request);
    const ttl = 60000; // 1 minute TTL

    // Check cache first
    const cachedData = this.getFromCache(cacheKey, ttl);
    if (cachedData) {
      this.logger.debug(`Cache HIT: ${cacheKey}`);
      return new Observable(subscriber => {
        subscriber.next(cachedData);
        subscriber.complete();
      });
    }

    this.logger.debug(`Cache MISS: ${cacheKey}`);

    return next.handle().pipe(
      tap((data) => {
        this.setCache(cacheKey, data, ttl);
      })
    );
  }

  private generateCacheKey(request: Request): string {
    const { method, url, query } = request;
    return `${method}:${url}:${JSON.stringify(query)}`;
  }

  private getFromCache(key: string, ttl: number): any | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const isExpired = Date.now() - cached.timestamp > ttl;
    if (isExpired) {
      this.cache.delete(key);
      return null;
    }

    return cached.data;
  }

  private setCache(key: string, data: any, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });

    // Simple cleanup: remove expired entries periodically
    if (this.cache.size > 1000) {
      this.cleanupExpiredEntries();
    }
  }

  private cleanupExpiredEntries(): void {
    const now = Date.now();
    for (const [key, value] of this.cache.entries()) {
      if (now - value.timestamp > value.ttl) {
        this.cache.delete(key);
      }
    }
  }
}
