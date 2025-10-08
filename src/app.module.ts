import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './modules/user/user.module';
import { ChatModule } from './modules/chat/chat.module';
// import * as redisStore from 'cache-manager-redis-store'; // Commented out for in-memory cache

/**
 * AppModule - Root module của ứng dụng NestJS
 * 
 * TypeScript & NestJS Concepts:
 * - Decorators: @Module() decorator để định nghĩa module
 * - Interface implementation: Module interface
 * - Import statement: ES6 modules
 * - Type inference: TypeScript tự động suy luận types
 */
@Module({
  imports: [
    // Configuration Module - Quản lý environment variables
    ConfigModule.forRoot({
      isGlobal: true, // Làm cho config có thể truy cập global
      envFilePath: ['.env.local', '.env'], // Thứ tự ưu tiên file env
      cache: true, // Cache config để tăng performance
    }),

    // Cache Module - In-memory cache (without Redis for simplicity)
    CacheModule.register({
      isGlobal: true,
      ttl: 60 * 60, // Default TTL: 1 hour (seconds)
      max: 100, // Maximum số items trong cache
    }),

    // Feature Modules
    UserModule, // User management module
    ChatModule, // Real-time chat với Socket.IO
  ],
  controllers: [AppController], // Root controller
  providers: [AppService], // Root service
})
export class AppModule {
  constructor() {
    console.log('🏗️  AppModule initialized');
  }
}
