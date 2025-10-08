import { Controller, Get, UseInterceptors, UseGuards } from '@nestjs/common';
import { AppService } from './app.service';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AuthGuard } from './common/guards/auth.guard';

/**
 * AppController - Root controller
 * 
 * TypeScript Concepts:
 * - Decorators: @Controller, @Get, @UseInterceptors, @UseGuards
 * - Dependency Injection: Constructor injection
 * - Return types: Explicit và implicit typing
 * - Access modifiers: private, public, protected
 */
@Controller()
export class AppController {
  /**
   * Constructor Dependency Injection
   * TypeScript shorthand: private tự động tạo property và assign value
   */
  constructor(private readonly appService: AppService) {}

  /**
   * Health check endpoint
   * GET /api/v1/
   */
  @Get()
  getHealthCheck(): {
    message: string;
    timestamp: string;
    uptime: number;
    environment: string;
    version: string;
  } {
    return this.appService.getHealthCheck();
  }

  /**
   * API info endpoint với interceptors
   * GET /api/v1/info
   */
  @Get('info')
  @UseInterceptors(LoggingInterceptor)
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
    return this.appService.getApiInfo();
  }

  /**
   * Protected endpoint example
   * GET /api/v1/protected
   * Requires authentication (demo purposes)
   */
  @Get('protected')
  @UseGuards(AuthGuard)
  getProtectedData(): {
    message: string;
    user: string;
    timestamp: string;
  } {
    return this.appService.getProtectedData();
  }
}
