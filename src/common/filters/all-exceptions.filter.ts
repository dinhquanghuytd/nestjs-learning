import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

/**
 * All Exceptions Filter - Global Error Handler
 * 
 * TypeScript & NestJS Advanced Concepts:
 * - Interface implementation: ExceptionFilter
 * - Generic exception catching: @Catch()
 * - Union types: HttpException | Error
 * - Type guards: instanceof checks
 * - Error response standardization
 * - Logging integration
 * - Environment-based error details
 */

// Standard error response interface
interface IErrorResponse {
  success: false;
  statusCode: number;
  timestamp: string;
  path: string;
  method: string;
  message: string;
  error?: string;
  details?: any;
  stack?: string;
  requestId?: string;
}

// Error types enumeration
enum ErrorType {
  VALIDATION = 'VALIDATION_ERROR',
  AUTHENTICATION = 'AUTHENTICATION_ERROR',
  AUTHORIZATION = 'AUTHORIZATION_ERROR',
  NOT_FOUND = 'NOT_FOUND_ERROR',
  CONFLICT = 'CONFLICT_ERROR',
  INTERNAL = 'INTERNAL_SERVER_ERROR',
  BAD_REQUEST = 'BAD_REQUEST_ERROR',
  TIMEOUT = 'TIMEOUT_ERROR',
  RATE_LIMIT = 'RATE_LIMIT_ERROR',
}

@Catch() // Catch all exceptions
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  /**
   * Main exception handling method
   * 
   * @param exception The caught exception (any type)
   * @param host ArgumentsHost containing request/response context
   */
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    // Generate unique request ID for tracing
    const requestId = this.generateRequestId();
    
    // Determine HTTP status code and error details
    const { statusCode, message, errorType, details } = this.extractErrorInfo(exception);
    
    // Create standardized error response
    const errorResponse: IErrorResponse = {
      success: false,
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      error: errorType,
      requestId,
      ...(details && { details }),
      // Include stack trace only in development
      ...(process.env.NODE_ENV !== 'production' && 
          exception instanceof Error && 
          { stack: exception.stack }),
    };

    // Log error with appropriate level
    this.logError(exception, request, statusCode, requestId);

    // Send error response
    response.status(statusCode).json(errorResponse);
  }

  /**
   * Extract error information from different exception types
   * Type discrimination và error handling
   */
  private extractErrorInfo(exception: unknown): {
    statusCode: number;
    message: string;
    errorType: ErrorType;
    details?: any;
  } {
    // Handle NestJS HttpException
    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      const statusCode = exception.getStatus();
      
      // Handle validation errors (class-validator)
      if (statusCode === HttpStatus.BAD_REQUEST && typeof response === 'object') {
        const validationResponse = response as any;
        if (validationResponse.message && Array.isArray(validationResponse.message)) {
          return {
            statusCode,
            message: 'Validation failed',
            errorType: ErrorType.VALIDATION,
            details: {
              validationErrors: validationResponse.message,
              error: validationResponse.error,
            },
          };
        }
      }

      return {
        statusCode,
        message: typeof response === 'string' ? response : (response as any).message || exception.message,
        errorType: this.mapStatusToErrorType(statusCode),
        details: typeof response === 'object' ? response : undefined,
      };
    }

    // Handle standard JavaScript errors
    if (exception instanceof Error) {
      // Database connection errors
      if (exception.name === 'MongoNetworkError' || exception.message.includes('ECONNREFUSED')) {
        return {
          statusCode: HttpStatus.SERVICE_UNAVAILABLE,
          message: 'Database connection failed',
          errorType: ErrorType.INTERNAL,
        };
      }

      // JWT errors
      if (exception.name === 'JsonWebTokenError') {
        return {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Invalid authentication token',
          errorType: ErrorType.AUTHENTICATION,
        };
      }

      if (exception.name === 'TokenExpiredError') {
        return {
          statusCode: HttpStatus.UNAUTHORIZED,
          message: 'Authentication token has expired',
          errorType: ErrorType.AUTHENTICATION,
        };
      }

      // Generic Error
      return {
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: exception.message || 'Internal server error',
        errorType: ErrorType.INTERNAL,
      };
    }

    // Handle unknown exceptions
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'An unexpected error occurred',
      errorType: ErrorType.INTERNAL,
    };
  }

  /**
   * Map HTTP status codes to error types
   */
  private mapStatusToErrorType(statusCode: number): ErrorType {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return ErrorType.BAD_REQUEST;
      case HttpStatus.UNAUTHORIZED:
        return ErrorType.AUTHENTICATION;
      case HttpStatus.FORBIDDEN:
        return ErrorType.AUTHORIZATION;
      case HttpStatus.NOT_FOUND:
        return ErrorType.NOT_FOUND;
      case HttpStatus.CONFLICT:
        return ErrorType.CONFLICT;
      case HttpStatus.REQUEST_TIMEOUT:
        return ErrorType.TIMEOUT;
      case HttpStatus.TOO_MANY_REQUESTS:
        return ErrorType.RATE_LIMIT;
      default:
        return ErrorType.INTERNAL;
    }
  }

  /**
   * Log errors with appropriate level and context
   * Structured logging for monitoring và debugging
   */
  private logError(
    exception: unknown,
    request: Request,
    statusCode: number,
    requestId: string,
  ): void {
    const { method, url, headers, body, params, query } = request;
    const userAgent = headers['user-agent'];
    const userId = (request as any).user?.sub;

    const logContext = {
      requestId,
      method,
      url,
      statusCode,
      userId,
      userAgent: userAgent?.substring(0, 100),
      params,
      query,
      // Only log body in development (avoid logging sensitive data)
      ...(process.env.NODE_ENV !== 'production' && { body }),
      timestamp: new Date().toISOString(),
    };

    const errorMessage = exception instanceof Error ? exception.message : 'Unknown error';
    const errorStack = exception instanceof Error ? exception.stack : undefined;

    // Different log levels based on status code
    if (statusCode >= 500) {
      this.logger.error(
        `💥 INTERNAL ERROR: ${errorMessage}`,
        errorStack,
        `Context: ${JSON.stringify(logContext)}`,
      );
    } else if (statusCode >= 400) {
      this.logger.warn(
        `⚠️  CLIENT ERROR: ${errorMessage}`,
        `Context: ${JSON.stringify(logContext)}`,
      );
    } else {
      this.logger.log(
        `ℹ️  ERROR: ${errorMessage}`,
        `Context: ${JSON.stringify(logContext)}`,
      );
    }
  }

  /**
   * Generate unique request ID for error tracing
   */
  private generateRequestId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * HTTP Exception Filter - Specialized for HTTP exceptions
 * More focused than AllExceptionsFilter
 */
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: HttpException, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    
    const status = exception.getStatus();
    const exceptionResponse = exception.getResponse();

    const errorResponse = {
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: typeof exceptionResponse === 'string' 
        ? exceptionResponse 
        : (exceptionResponse as any).message,
      ...(typeof exceptionResponse === 'object' && exceptionResponse),
    };

    this.logger.error(
      `HTTP Exception: ${request.method} ${request.url} - Status: ${status}`,
      JSON.stringify(errorResponse),
    );

    response.status(status).json(errorResponse);
  }
}

/**
 * Validation Exception Filter - Specialized for validation errors
 * Enhanced validation error formatting
 */
@Catch()
export class ValidationExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ValidationExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Only handle validation exceptions
    if (!(exception instanceof HttpException) || exception.getStatus() !== HttpStatus.BAD_REQUEST) {
      throw exception; // Re-throw if not a validation error
    }

    const exceptionResponse = exception.getResponse() as any;
    
    // Check if it's a validation error
    if (!exceptionResponse.message || !Array.isArray(exceptionResponse.message)) {
      throw exception; // Re-throw if not a validation error
    }

    // Format validation errors
    const validationErrors = this.formatValidationErrors(exceptionResponse.message);

    const errorResponse = {
      success: false,
      statusCode: HttpStatus.BAD_REQUEST,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message: 'Validation failed',
      error: 'VALIDATION_ERROR',
      details: {
        validationErrors,
        totalErrors: validationErrors.length,
      },
    };

    this.logger.warn(
      `Validation Error: ${request.method} ${request.url}`,
      JSON.stringify(errorResponse.details),
    );

    response.status(HttpStatus.BAD_REQUEST).json(errorResponse);
  }

  /**
   * Format validation errors into structured format
   */
  private formatValidationErrors(errors: string[]): Array<{
    field: string;
    errors: string[];
  }> {
    const fieldErrors = new Map<string, string[]>();

    errors.forEach(error => {
      // Extract field name from error message
      const match = error.match(/^(\w+)\s/);
      const field = match ? match[1] : 'unknown';
      
      if (!fieldErrors.has(field)) {
        fieldErrors.set(field, []);
      }
      
      fieldErrors.get(field)?.push(error);
    });

    return Array.from(fieldErrors.entries()).map(([field, errors]) => ({
      field,
      errors,
    }));
  }
}

/**
 * Database Exception Filter - Handle database-related errors
 * Specific error handling for database operations
 */
@Catch()
export class DatabaseExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(DatabaseExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    // Only handle database-related exceptions
    if (!this.isDatabaseError(exception)) {
      throw exception; // Re-throw if not a database error
    }

    const { statusCode, message, errorCode } = this.mapDatabaseError(exception);

    const errorResponse = {
      success: false,
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      error: 'DATABASE_ERROR',
      errorCode,
    };

    this.logger.error(
      `Database Error: ${request.method} ${request.url} - ${message}`,
      exception.stack,
    );

    response.status(statusCode).json(errorResponse);
  }

  private isDatabaseError(exception: any): boolean {
    const databaseErrorNames = [
      'MongoError',
      'MongoNetworkError',
      'MongoServerError',
      'ValidationError',
      'CastError',
      'QueryFailedError',
    ];

    return databaseErrorNames.includes(exception.name) ||
           exception.message?.includes('ECONNREFUSED') ||
           exception.code?.toString().startsWith('11'); // MongoDB error codes
  }

  private mapDatabaseError(exception: any): {
    statusCode: number;
    message: string;
    errorCode: string;
  } {
    // MongoDB duplicate key error
    if (exception.code === 11000) {
      return {
        statusCode: HttpStatus.CONFLICT,
        message: 'Duplicate entry found',
        errorCode: 'DUPLICATE_KEY',
      };
    }

    // Connection errors
    if (exception.name === 'MongoNetworkError' || exception.message?.includes('ECONNREFUSED')) {
      return {
        statusCode: HttpStatus.SERVICE_UNAVAILABLE,
        message: 'Database connection failed',
        errorCode: 'CONNECTION_FAILED',
      };
    }

    // Validation errors
    if (exception.name === 'ValidationError') {
      return {
        statusCode: HttpStatus.BAD_REQUEST,
        message: 'Database validation failed',
        errorCode: 'VALIDATION_FAILED',
      };
    }

    // Generic database error
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Database operation failed',
      errorCode: 'DATABASE_ERROR',
    };
  }
}
