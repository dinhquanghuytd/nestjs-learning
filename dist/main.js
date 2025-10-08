"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const common_1 = require("@nestjs/common");
const all_exceptions_filter_1 = require("./common/filters/all-exceptions.filter");
const logging_interceptor_1 = require("./common/interceptors/logging.interceptor");
const swagger_1 = require("@nestjs/swagger");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        disableErrorMessages: false,
    }));
    app.useGlobalFilters(new all_exceptions_filter_1.AllExceptionsFilter());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor());
    app.enableCors({
        origin: ['http://localhost:3000', 'http://localhost:3001'],
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
        credentials: true,
    });
    const config = new swagger_1.DocumentBuilder()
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
        .addBearerAuth({
        description: 'JWT Authorization header using the Bearer scheme',
        name: 'Authorization',
        bearerFormat: 'JWT',
        scheme: 'Bearer',
        type: 'http',
        in: 'Header',
    }, 'JWT-auth')
        .addTag('Health', 'Application health check endpoints')
        .addTag('Users', 'User management operations')
        .addTag('Authentication', 'Authentication related endpoints')
        .addServer('http://localhost:3000', 'Development Server')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('docs', app, document, {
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
    const port = parseInt(process.env.PORT ?? '3000', 10);
    await app.listen(port);
    console.log(`🚀 Application is running on: http://localhost:${port}/api/v1`);
    console.log(`📚 Socket.IO server is running on: ws://localhost:${port}/chat`);
    console.log(`📖 API Documentation (Swagger): http://localhost:${port}/docs`);
}
bootstrap().catch((error) => {
    console.error('❌ Failed to start application:', error);
    process.exit(1);
});
//# sourceMappingURL=main.js.map