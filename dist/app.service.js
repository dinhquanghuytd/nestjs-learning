"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppService = void 0;
const common_1 = require("@nestjs/common");
let AppService = class AppService {
    getHealthCheck() {
        return {
            message: 'NestJS Advanced Project is running! 🚀',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
            environment: process.env.NODE_ENV || 'development',
            version: '1.0.0',
        };
    }
    getApiInfo() {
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
    getProtectedData() {
        return {
            message: 'This is protected data accessible only with valid authentication',
            user: 'authenticated-user',
            timestamp: new Date().toISOString(),
        };
    }
};
exports.AppService = AppService;
exports.AppService = AppService = __decorate([
    (0, common_1.Injectable)()
], AppService);
//# sourceMappingURL=app.service.js.map