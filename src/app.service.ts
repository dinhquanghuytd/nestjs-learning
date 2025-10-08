import { Injectable } from '@nestjs/common';

/**
 * AppService - Root service
 * 
 * TypeScript Concepts:
 * - Injectable decorator: Đánh dấu class có thể inject
 * - Return type annotations: Explicit typing cho methods
 * - Object literal types: Inline type definitions  
 * - Template literals: String interpolation
 * - Process object: Node.js global object
 */
@Injectable()
export class AppService {
  /**
   * Health check service method
   * Sử dụng explicit return type để type safety
   */
  getHealthCheck(): {
    message: string;
    timestamp: string;
    uptime: number;
    environment: string;
    version: string;
  } {
    return {
      message: 'NestJS Advanced Project is running! 🚀',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      version: '1.0.0',
    };
  }

  /**
   * API information với complex return type
   * Demonstrate TypeScript object literal types
   */
  getApiInfo(): {
    name: string;
    description: string;
    version: string;
    author: string;
    features: string[];
    typescript: {
      version: string;
      features: string[];
    };
    nestjs: {
      version: string;
      concepts: string[];
    };
  } {
    return {
      name: 'NestJS Advanced TypeScript Project',
      description: 'A comprehensive NestJS project demonstrating TypeScript concepts from basic to advanced',
      version: '1.0.0',
      author: 'SieuViet Developer',
      features: [
        'TypeScript Configuration',
        'NestJS Modules & Controllers',
        'Dependency Injection',
        'Guards & Interceptors',
        'Exception Filters',
        'Socket.IO Integration',
        'Redis Caching',
        'Validation Pipes',
        'Custom Decorators',
      ],
      typescript: {
        version: '5.1.3',
        features: [
          'Strict Type Checking',
          'Decorators & Metadata',
          'Generics & Utility Types',
          'Union & Intersection Types',
          'Conditional Types',
          'Template Literal Types',
          'Mapped Types',
          'Type Guards',
          'Async/Await',
          'Optional Chaining',
          'Nullish Coalescing',
        ],
      },
      nestjs: {
        version: '10.0.0',
        concepts: [
          'Modules (Feature Organization)',
          'Controllers (HTTP Layer)',
          'Services/Providers (Business Logic)',
          'Dependency Injection',
          'Guards (Authentication/Authorization)',
          'Interceptors (AOP - Aspect Oriented Programming)',
          'Pipes (Validation & Transformation)',
          'Exception Filters (Error Handling)',
          'Middleware (Request Processing)',
          'WebSocket Gateways',
          'Caching',
          'Configuration Management',
        ],
      },
    };
  }

  /**
   * Protected data demo
   * Simple method với return type
   */
  getProtectedData(): {
    message: string;
    user: string;
    timestamp: string;
  } {
    return {
      message: 'This is protected data accessible only with valid authentication',
      user: 'authenticated-user', // In real app, this would come from JWT token
      timestamp: new Date().toISOString(),
    };
  }
}
