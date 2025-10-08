import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';

/**
 * User Module - Feature Module
 * 
 * NestJS Module Concepts:
 * - Feature module organization
 * - Provider registration
 * - Controller registration
 * - Dependency injection setup
 * - Module encapsulation
 */
@Module({
  controllers: [UserController], // HTTP endpoints
  providers: [UserService], // Services and business logic
  exports: [UserService], // Make UserService available to other modules
})
export class UserModule {
  constructor() {
    console.log('👤 UserModule initialized');
  }
}
