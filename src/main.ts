import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

/**
 * Bootstrap function - Điểm khởi đầu của ứng dụng NestJS
 * 
 * TypeScript Concepts được sử dụng:
 * - async/await: Xử lý bất đồng bộ
 * - Arrow functions: Syntax hiện đại
 * - Destructuring: Lấy port từ process.env
 * - Optional chaining (?.) và nullish coalescing (??)
 */
async function bootstrap(): Promise<void> {
  // Tạo NestJS application instance
  const app = await NestFactory.create(AppModule);

  // Global Configuration
  app.setGlobalPrefix('api/v1'); // Prefix cho tất cả routes

  // Global Pipes - Validation và transformation
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true, // Tự động transform types
      whitelist: true, // Chỉ cho phép properties có decorator
      forbidNonWhitelisted: true, // Throw error nếu có extra properties
      disableErrorMessages: false, // Hiển thị error messages
    }),
  );

  // Global Filters - Exception handling
  app.useGlobalFilters(new AllExceptionsFilter());

  // Global Interceptors - Logging và response transformation
  app.useGlobalInterceptors(new LoggingInterceptor());

  // CORS Configuration
  app.enableCors({
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    credentials: true,
  });

  // Swagger API Documentation Setup
  const config = new DocumentBuilder()
    .setTitle('NestJS Advanced TypeScript API')
    .setDescription(`
      Comprehensive NestJS API demonstrating TypeScript concepts from basic to advanced.
      
      Features:
      • User Management with CRUD operations
      • Real-time Chat with WebSocket
      • Authentication & Authorization
      • Caching & Performance optimization
      • Comprehensive error handling
      
      TypeScript Features Demonstrated:
      • Advanced Types & Generics
      • Decorators & Metadata
      • Interface & Type Safety
      • Union & Intersection Types
      • Utility Types & Type Guards
    `)
    .setVersion('1.0.0')
    .setContact('SieuViet Developer', 'https://github.com', 'developer@sieuviet.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addBearerAuth(
      {
        description: 'JWT Authorization header using the Bearer scheme',
        name: 'Authorization',
        bearerFormat: 'JWT',
        scheme: 'Bearer',
        type: 'http',
        in: 'Header',
      },
      'JWT-auth',
    )
    .addTag('Health', 'Application health check endpoints')
    .addTag('Users', 'User management operations')
    .addTag('Authentication', 'Authentication related endpoints')
    .addServer('http://localhost:3000', 'Development Server')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, {
    customSiteTitle: 'NestJS Advanced API Docs',
    customfavIcon: 'https://nestjs.com/img/logo_text.svg',
    customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info hgroup.main h2 { color: #e53e3e }
      .swagger-ui .scheme-container { background: #f7fafc; padding: 10px; border-radius: 5px }
    `,
    swaggerOptions: {
      persistAuthorization: true,
      displayRequestDuration: true,
      filter: true,
      showExtensions: true,
      showCommonExtensions: true,
    },
  });

  // Port configuration với type safety
  const port: number = parseInt(process.env.PORT ?? '3000', 10);
  
  await app.listen(port);
  
  console.log(`🚀 Application is running on: http://localhost:${port}/api/v1`);
  console.log(`📚 Socket.IO server is running on: ws://localhost:${port}/chat`);
  console.log(`📖 API Documentation (Swagger): http://localhost:${port}/docs`);
}

// Error handling cho bootstrap
bootstrap().catch((error: Error) => {
  console.error('❌ Failed to start application:', error);
  process.exit(1);
});
