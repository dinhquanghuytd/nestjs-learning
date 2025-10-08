import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';

/**
 * Authentication Guard
 * 
 * TypeScript & NestJS Advanced Concepts:
 * - Interface implementation: CanActivate
 * - Generic types: ExecutionContext
 * - Union types: boolean | Promise<boolean> | Observable<boolean>
 * - Type guards và assertions
 * - Decorator metadata reflection
 * - JWT token validation (simulated)
 * - Role-based access control
 */

// Custom decorator for roles (would be in separate file)
export const ROLES_KEY = 'roles';
export const Roles = (...roles: string[]) =>
  (target: any, key?: string, descriptor?: PropertyDescriptor) => {
    Reflect.defineMetadata(ROLES_KEY, roles, descriptor?.value || target);
  };

// Mock JWT payload interface
interface IJwtPayload {
  sub: string; // user ID
  username: string;
  email: string;
  role: string;
  iat: number; // issued at
  exp: number; // expiration
}

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  /**
   * Main guard method - determines if request should proceed
   * 
   * @param context ExecutionContext - contains request information
   * @returns boolean indicating if request is authorized
   */
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Get HTTP request object
    const request = context.switchToHttp().getRequest();
    
    // Extract token from Authorization header
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Authentication token is required');
    }

    try {
      // Validate and decode JWT token (mock implementation)
      const payload = this.validateToken(token);
      
      // Attach user info to request object
      request.user = payload;

      // Check role-based permissions
      const requiredRoles = this.reflector.getAllAndOverride<string[]>(
        ROLES_KEY,
        [context.getHandler(), context.getClass()],
      );

      if (requiredRoles) {
        return this.validateRoles(payload.role, requiredRoles);
      }

      return true;
    } catch (error) {
      if (error instanceof ForbiddenException) {
        throw error;
      }
      throw new UnauthorizedException('Invalid or expired authentication token');
    }
  }

  /**
   * Extract Bearer token from Authorization header
   * TypeScript string manipulation với type safety
   */
  private extractTokenFromHeader(request: any): string | undefined {
    const authHeader = request.headers?.authorization;
    
    if (!authHeader || typeof authHeader !== 'string') {
      return undefined;
    }

    const [type, token] = authHeader.split(' ') as [string, string];
    
    return type === 'Bearer' ? token : undefined;
  }

  /**
   * Mock JWT token validation
   * In real app, this would use jsonwebtoken library
   * 
   * @param token JWT token string
   * @returns Decoded JWT payload
   */
  private validateToken(token: string): IJwtPayload {
    // Mock validation - in real app use jwt.verify()
    if (token === 'invalid-token') {
      throw new UnauthorizedException('Invalid token');
    }

    if (token === 'expired-token') {
      throw new UnauthorizedException('Token has expired');
    }

    // Mock payload for demo purposes
    // In real app, this would be the actual decoded JWT
    const mockPayload: IJwtPayload = {
      sub: 'user-123',
      username: 'testuser',
      email: 'user@example.com',
      role: 'user',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600, // 1 hour
    };

    // Admin token simulation
    if (token === 'admin-token') {
      mockPayload.role = 'admin';
      mockPayload.sub = 'admin-123';
      mockPayload.username = 'admin';
      mockPayload.email = 'admin@example.com';
    }

    return mockPayload;
  }

  /**
   * Validate user roles against required roles
   * Array operations with TypeScript type safety
   * 
   * @param userRole Current user's role
   * @param requiredRoles Array of allowed roles
   * @returns boolean indicating if user has required role
   */
  private validateRoles(userRole: string, requiredRoles: string[]): boolean {
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const hasRole = requiredRoles.includes(userRole);
    
    if (!hasRole) {
      throw new ForbiddenException(
        `Access denied. Required roles: ${requiredRoles.join(', ')}. Your role: ${userRole}`
      );
    }

    return true;
  }
}

/**
 * JWT Guard for WebSocket connections
 * Extends basic auth guard for Socket.IO
 */
@Injectable()
export class WsJwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    // Get WebSocket client
    const client = context.switchToWs().getClient();
    
    // Extract token from handshake
    const token = client.handshake?.auth?.token || client.handshake?.query?.token;
    
    if (!token) {
      return false;
    }

    try {
      // Validate token (simplified)
      const isValid = this.validateWsToken(token);
      return isValid;
    } catch {
      return false;
    }
  }

  private validateWsToken(token: string): boolean {
    // Mock validation for WebSocket tokens
    return token !== 'invalid-token' && token !== 'expired-token';
  }
}

/**
 * Optional Auth Guard - allows both authenticated and anonymous access
 * Useful for endpoints that have different behavior for logged-in users
 */
@Injectable()
export class OptionalAuthGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (token) {
      try {
        const payload = this.validateToken(token);
        request.user = payload;
      } catch {
        // Token is invalid, but we allow anonymous access
        request.user = null;
      }
    } else {
      request.user = null;
    }

    return true; // Always allow access
  }

  private extractTokenFromHeader(request: any): string | undefined {
    const authHeader = request.headers?.authorization;
    if (!authHeader || typeof authHeader !== 'string') {
      return undefined;
    }
    const [type, token] = authHeader.split(' ') as [string, string];
    return type === 'Bearer' ? token : undefined;
  }

  private validateToken(token: string): IJwtPayload {
    // Same mock validation as AuthGuard
    if (token === 'invalid-token' || token === 'expired-token') {
      throw new UnauthorizedException();
    }

    return {
      sub: 'user-123',
      username: 'testuser',
      email: 'user@example.com',
      role: 'user',
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
    };
  }
}
