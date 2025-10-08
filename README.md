# 🚀 NestJS TypeScript Advanced Project

## 📋 Mô Tả Dự Án

Dự án NestJS comprehensive demonstrating TypeScript concepts từ cơ bản đến nâng cao, bao gồm:
- ✅ RESTful API với đầy đủ CRUD operations
- ✅ WebSocket real-time chat với Socket.IO
- ✅ Cache management (In-memory/Redis)
- ✅ Authentication guards & Authorization  
- ✅ Request/Response interceptors
- ✅ Global exception filters
- ✅ Data validation với class-validator
- ✅ API documentation với Swagger
- ✅ TypeScript advanced concepts showcase

## 🌐 Truy Cập Ứng Dụng

### 🌐 API Endpoints
- **Base URL**: http://localhost:3000/api/v1
- **Health Check**: http://localhost:3000/api/v1
- **📖 API Documentation (Swagger)**: http://localhost:3000/docs

### 🔌 WebSocket Chat
- **Socket.IO Server**: ws://localhost:3000/chat
- **Test Client**: Mở `chat-test.html` trong browser

### 📖 Testing Guide
- Xem chi tiết trong **[SOCKET_TESTING_GUIDE.md](./SOCKET_TESTING_GUIDE.md)**

## 📚 Mục Lục

- [🎯 Tổng Quan](#-tổng-quan)
- [🏗️ Kiến Trúc](#️-kiến-trúc)
- [🔧 Cài Đặt](#-cài-đặt)
- [🚀 Chạy Ứng Dụng](#-chạy-ứng-dụng)
- [📖 TypeScript Concepts](#-typescript-concepts)
- [🏛️ NestJS Architecture](#️-nestjs-architecture)
- [🔐 Authentication & Authorization](#-authentication--authorization)
- [💬 Real-time Chat](#-real-time-chat)
- [📊 Caching với Redis](#-caching-với-redis)
- [🛡️ Error Handling](#️-error-handling)
- [📡 API Documentation](#-api-documentation)
- [🧪 Testing](#-testing)
- [🚢 Deployment](#-deployment)

## 🎯 Tổng Quan

Dự án này được thiết kế để minh họa:

### TypeScript Features (Cơ Bản → Nâng Cao)
- ✅ **Basic Types**: string, number, boolean, arrays
- ✅ **Advanced Types**: Union, Intersection, Conditional Types
- ✅ **Generics**: Type parameters, constraints, utility types
- ✅ **Decorators**: Class, method, property decorators
- ✅ **Interfaces & Classes**: Contracts và implementations
- ✅ **Enums**: Named constants và string enums
- ✅ **Type Guards**: Runtime type checking
- ✅ **Mapped Types**: Transforming types
- ✅ **Template Literal Types**: String manipulation at type level
- ✅ **Utility Types**: Partial, Pick, Omit, Record, etc.

### NestJS Features
- 🏗️ **Modular Architecture**: Feature-based modules
- 🎮 **Controllers**: HTTP request handling
- 🔧 **Services**: Business logic separation
- 💉 **Dependency Injection**: IoC container
- 🛡️ **Guards**: Authentication và authorization
- 🔄 **Interceptors**: AOP pattern implementation
- 🚰 **Pipes**: Data validation và transformation
- ⚡ **Exception Filters**: Centralized error handling
- 🔌 **WebSocket Gateways**: Real-time communication
- 🗄️ **Caching**: Performance optimization

## 🏗️ Kiến Trúc

```
src/
├── main.ts                     # Application entry point
├── app.module.ts              # Root module
├── app.controller.ts          # Root controller
├── app.service.ts             # Root service
├── common/                    # Shared utilities
│   ├── guards/               # Authentication guards
│   ├── interceptors/         # Logging, caching interceptors
│   └── filters/              # Exception filters
└── modules/                  # Feature modules
    ├── user/                 # User management
    │   ├── dto/             # Data Transfer Objects
    │   ├── interfaces/      # Type definitions
    │   ├── user.controller.ts
    │   ├── user.service.ts
    │   └── user.module.ts
    └── chat/                # Real-time chat
        ├── interfaces/      # Socket event types
        ├── chat.gateway.ts  # WebSocket handler
        ├── chat.service.ts
        └── chat.module.ts
```

## 🔧 Cài Đặt

### Prerequisites
- Node.js 18+ 
- npm hoặc yarn
- Redis server (cho caching)

### Dependencies Installation
```bash
# Cài đặt dependencies
npm install

# Hoặc với Yarn
yarn install
```

### Environment Setup
Tạo file `.env` trong root directory:

```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# JWT Configuration (for production)
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRATION=1h

# Logging
LOG_LEVEL=debug
```

## 🚀 Chạy Ứng Dụng

### Development Mode
```bash
# Watch mode với hot reload
npm run start:dev

# Debug mode
npm run start:debug
```

### Production Mode
```bash
# Build application
npm run build

# Start production server
npm run start:prod
```

### Các Scripts Khác
```bash
# Linting
npm run lint

# Format code
npm run format

# Run tests
npm run test

# Test coverage
npm run test:cov
```

## 📖 TypeScript Concepts

### 1. Basic Types và Type Annotations

```typescript
// Primitive types
let username: string = 'john_doe';
let age: number = 25;
let isActive: boolean = true;

// Array types
let tags: string[] = ['typescript', 'nestjs'];
let scores: Array<number> = [95, 87, 92];

// Object types
let user: { name: string; age: number } = {
  name: 'John',
  age: 25
};
```

### 2. Interfaces và Type Aliases

```typescript
// Interface - Contract definition
interface IUser {
  readonly id: string;
  email: string;
  username: string;
  firstName?: string; // Optional property
  lastName?: string;
}

// Type alias
type UserStatus = 'active' | 'inactive' | 'pending';

// Interface inheritance
interface IAdmin extends IUser {
  permissions: string[];
  role: 'admin';
}
```

### 3. Enums

```typescript
// String enum
enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

// Numeric enum
enum HttpStatus {
  OK = 200,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  NOT_FOUND = 404,
}
```

### 4. Generics

```typescript
// Generic function
function createResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
    timestamp: new Date().toISOString(),
  };
}

// Generic interface
interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

// Generic constraints
interface Identifiable {
  id: string;
}

function updateEntity<T extends Identifiable>(entity: T): T {
  return { ...entity, updatedAt: new Date() };
}
```

### 5. Union và Intersection Types

```typescript
// Union types
type Status = 'loading' | 'success' | 'error';
type ID = string | number;

// Intersection types
type UserWithTimestamps = IUser & {
  createdAt: Date;
  updatedAt: Date;
};
```

### 6. Utility Types

```typescript
// Partial - makes all properties optional
type PartialUser = Partial<IUser>;

// Pick - selects specific properties
type UserSummary = Pick<IUser, 'id' | 'username' | 'email'>;

// Omit - excludes specific properties
type CreateUserData = Omit<IUser, 'id'>;

// Record - creates object type with specific keys
type UserRolePermissions = Record<UserRole, string[]>;
```

### 7. Advanced Types

```typescript
// Conditional types
type ApiResponse<T> = T extends string
  ? { message: T }
  : { data: T };

// Mapped types
type Optional<T> = {
  [K in keyof T]?: T[K];
};

// Template literal types
type EventType = `user.${string}`;
type UserEvents = 'user.created' | 'user.updated' | 'user.deleted';
```

### 8. Type Guards

```typescript
// Type predicate function
function isString(value: unknown): value is string {
  return typeof value === 'string';
}

// Usage
function processValue(value: string | number) {
  if (isString(value)) {
    // TypeScript knows value is string here
    return value.toUpperCase();
  }
  // TypeScript knows value is number here
  return value.toFixed(2);
}
```

## 🏛️ NestJS Architecture

### 1. Modules - Tổ Chức Ứng Dụng

```typescript
@Module({
  imports: [
    // Other modules this module depends on
    ConfigModule,
    CacheModule,
  ],
  controllers: [UserController], // HTTP endpoints
  providers: [UserService],      // Business logic
  exports: [UserService],        // Make available to other modules
})
export class UserModule {}
```

**Concepts:**
- **Feature Modules**: Tổ chức theo tính năng
- **Shared Modules**: Utilities dùng chung
- **Global Modules**: Available throughout application
- **Dynamic Modules**: Configured at runtime

### 2. Controllers - HTTP Layer

```typescript
@Controller('users')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get()
  @UseGuards(AuthGuard)
  @UseInterceptors(CacheInterceptor)
  async findAll(@Query() query: QueryUserDto): Promise<ApiResponse<User[]>> {
    const users = await this.userService.findAll(query);
    return { success: true, data: users };
  }

  @Post()
  @UsePipes(ValidationPipe)
  async create(@Body() createUserDto: CreateUserDto): Promise<ApiResponse<User>> {
    const user = await this.userService.create(createUserDto);
    return { success: true, data: user };
  }
}
```

**Key Concepts:**
- **Route Parameters**: `@Param('id')`
- **Query Parameters**: `@Query()`
- **Request Body**: `@Body()`
- **Headers**: `@Headers()`
- **HTTP Status**: `@HttpCode()`

### 3. Services - Business Logic

```typescript
@Injectable()
export class UserService {
  constructor(
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
    private configService: ConfigService,
  ) {}

  async findById(id: string): Promise<User | null> {
    // Check cache first
    const cacheKey = `user:${id}`;
    const cached = await this.cacheManager.get<User>(cacheKey);
    
    if (cached) {
      return cached;
    }

    // Fetch from database
    const user = await this.fetchUserFromDatabase(id);
    
    // Cache result
    if (user) {
      await this.cacheManager.set(cacheKey, user, 300); // 5 minutes
    }

    return user;
  }
}
```

### 4. DTOs - Data Transfer Objects

```typescript
export class CreateUserDto {
  @IsEmail()
  @Transform(({ value }) => value.toLowerCase())
  email: string;

  @IsString()
  @MinLength(3)
  @MaxLength(20)
  @Matches(/^[a-zA-Z0-9_-]+$/)
  username: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/)
  password: string;

  @IsOptional()
  @IsEnum(UserRole)
  role?: UserRole = UserRole.USER;
}
```

**Validation Features:**
- **Type Transformation**: `@Transform()`
- **Required Fields**: `@IsNotEmpty()`
- **String Validation**: `@IsString()`, `@MinLength()`, `@MaxLength()`
- **Email Validation**: `@IsEmail()`
- **Pattern Matching**: `@Matches()`
- **Enum Validation**: `@IsEnum()`

## 🔐 Authentication & Authorization

### 1. Authentication Guard

```typescript
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean | Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);
    
    if (!token) {
      throw new UnauthorizedException('Token required');
    }

    try {
      const payload = this.validateToken(token);
      request.user = payload; // Attach user to request
      return true;
    } catch {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

### 2. Role-Based Access Control

```typescript
// Custom decorator
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);

// Usage in controller
@Get('/admin-only')
@UseGuards(AuthGuard, RolesGuard)
@Roles('admin')
async getAdminData() {
  return { message: 'Admin only data' };
}
```

### 3. JWT Token Examples

```bash
# Valid user token (for testing)
curl -H "Authorization: Bearer valid-token" http://localhost:3000/api/v1/users

# Admin token (for testing)
curl -H "Authorization: Bearer admin-token" http://localhost:3000/api/v1/users

# Invalid token (will return 401)
curl -H "Authorization: Bearer invalid-token" http://localhost:3000/api/v1/users
```

## 💬 Real-time Chat

### 1. WebSocket Gateway

```typescript
@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('message:send')
  async handleMessage(
    @MessageBody() data: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const message = await this.chatService.createMessage(data, client.data.userId);
    
    // Broadcast to room
    this.server.to(data.roomId).emit('message:new', message);
  }
}
```

### 2. Client Connection Example

```javascript
// Frontend JavaScript example
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000/chat', {
  query: {
    userId: 'user-123',
    username: 'john_doe',
  }
});

// Send message
socket.emit('message:send', {
  content: 'Hello everyone!',
  roomId: 'general',
  type: 'text',
});

// Listen for new messages
socket.on('message:new', (message) => {
  console.log('New message:', message);
});

// Join room
socket.emit('room:join', { roomId: 'general' });
```

### 3. Available Socket Events

**Client → Server:**
- `message:send` - Send new message
- `message:edit` - Edit existing message
- `message:delete` - Delete message
- `room:join` - Join chat room
- `room:leave` - Leave chat room
- `room:create` - Create new room
- `typing:start` - Start typing indicator
- `typing:stop` - Stop typing indicator

**Server → Client:**
- `message:new` - New message received
- `message:updated` - Message was edited
- `message:deleted` - Message was deleted
- `user:joined` - User joined room
- `user:left` - User left room
- `users:online` - Online users list
- `typing:user` - User is typing
- `error` - Error occurred

## 📊 Caching với Redis

### 1. Global Cache Setup

```typescript
// app.module.ts
CacheModule.register({
  isGlobal: true,
  store: redisStore,
  host: 'localhost',
  port: 6379,
  ttl: 60 * 60, // 1 hour default TTL
}),
```

### 2. Controller Level Caching

```typescript
@Get()
@UseInterceptors(CacheInterceptor)
@CacheTTL(300) // 5 minutes
async findAll(): Promise<User[]> {
  return this.userService.findAll();
}
```

### 3. Service Level Caching

```typescript
@Injectable()
export class UserService {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache) {}

  async findById(id: string): Promise<User> {
    const cacheKey = `user:${id}`;
    
    // Try cache first
    let user = await this.cacheManager.get<User>(cacheKey);
    
    if (!user) {
      user = await this.fetchFromDatabase(id);
      await this.cacheManager.set(cacheKey, user, 600); // 10 minutes
    }
    
    return user;
  }

  async updateUser(id: string, data: UpdateUserDto): Promise<User> {
    const user = await this.update(id, data);
    
    // Invalidate cache
    await this.cacheManager.del(`user:${id}`);
    
    return user;
  }
}
```

## 🛡️ Error Handling

### 1. Global Exception Filter

```typescript
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const statusCode = this.getStatusCode(exception);
    const message = this.getMessage(exception);

    const errorResponse = {
      success: false,
      statusCode,
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      message,
      ...(process.env.NODE_ENV !== 'production' && {
        stack: exception.stack,
      }),
    };

    response.status(statusCode).json(errorResponse);
  }
}
```

### 2. Custom Exceptions

```typescript
// Custom business logic exceptions
export class UserAlreadyExistsException extends ConflictException {
  constructor(email: string) {
    super(`User with email ${email} already exists`);
  }
}

export class InsufficientPermissionsException extends ForbiddenException {
  constructor(action: string) {
    super(`Insufficient permissions to ${action}`);
  }
}
```

### 3. Error Response Format

```json
{
  "success": false,
  "statusCode": 400,
  "timestamp": "2024-01-15T10:30:00.000Z",
  "path": "/api/v1/users",
  "method": "POST",
  "message": "Validation failed",
  "error": "VALIDATION_ERROR",
  "details": {
    "validationErrors": [
      {
        "field": "email",
        "errors": ["email must be a valid email address"]
      }
    ]
  }
}
```

## 📡 API Documentation

### 1. Available Endpoints

#### Health Check
```http
GET /api/v1/
GET /api/v1/info
GET /api/v1/protected (requires auth)
```

#### User Management
```http
GET    /api/v1/users              # Get all users (with pagination)
GET    /api/v1/users/:id          # Get user by ID
POST   /api/v1/users              # Create new user
PUT    /api/v1/users/:id          # Update user (requires auth)
PATCH  /api/v1/users/:id/soft-delete # Soft delete user (requires auth)
PATCH  /api/v1/users/:id/restore  # Restore user (requires auth)
DELETE /api/v1/users/:id          # Hard delete user (requires auth)
GET    /api/v1/users/stats        # Get user statistics (requires auth)
PATCH  /api/v1/users/bulk-status  # Bulk update status (requires auth)
```

### 2. Request/Response Examples

#### Create User
```bash
curl -X POST http://localhost:3000/api/v1/users \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "username": "john_doe",
    "password": "StrongP@ssw0rd",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

Response:
```json
{
  "success": true,
  "message": "User created successfully",
  "data": {
    "id": "uuid-here",
    "email": "john@example.com",
    "username": "john_doe",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "status": "active",
    "role": "user",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

#### Get Users with Filtering
```bash
curl "http://localhost:3000/api/v1/users?page=1&limit=10&status=active&search=john"
```

### 3. WebSocket Events

Connect to: `ws://localhost:3000/chat`

```javascript
const socket = io('http://localhost:3000/chat', {
  query: { userId: 'user-123', username: 'john_doe' }
});
```

## 🧪 Testing

### 1. Unit Tests
```bash
# Run all tests
npm run test

# Run specific test file
npm run test -- user.service.spec.ts

# Run tests in watch mode
npm run test:watch
```

### 2. Integration Tests
```bash
# Run e2e tests
npm run test:e2e

# Generate coverage report
npm run test:cov
```

### 3. Example Test

```typescript
describe('UserService', () => {
  let service: UserService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UserService],
    }).compile();

    service = module.get<UserService>(UserService);
  });

  it('should create a user', async () => {
    const createUserDto: CreateUserDto = {
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123',
    };

    const result = await service.create(createUserDto);

    expect(result).toBeDefined();
    expect(result.email).toBe(createUserDto.email);
    expect(result.username).toBe(createUserDto.username);
  });
});
```

## 🚢 Deployment

### 1. Docker Deployment

```dockerfile
# Dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY . .
RUN npm run build

EXPOSE 3000

CMD ["node", "dist/main"]
```

### 2. Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - REDIS_HOST=redis
    depends_on:
      - redis

  redis:
    image: redis:alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

volumes:
  redis_data:
```

### 3. Production Environment

```bash
# Build for production
npm run build

# Start production server
npm run start:prod

# With PM2
pm2 start dist/main.js --name "nestjs-app"
```

## 🎓 Learning Path

### Beginner Level
1. ✅ Hiểu TypeScript basic types
2. ✅ Làm quen với NestJS decorators
3. ✅ Tạo controllers và services đơn giản
4. ✅ Sử dụng DTOs cho validation

### Intermediate Level
1. ✅ Implement authentication guards
2. ✅ Sử dụng interceptors cho logging
3. ✅ Setup caching với Redis
4. ✅ Xử lý errors với exception filters

### Advanced Level
1. ✅ WebSocket real-time communication
2. ✅ Complex TypeScript patterns
3. ✅ Performance optimization
4. ✅ Testing strategies
5. ✅ Deployment và monitoring

## 🤝 Contributing

1. Fork the project
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🎉 Conclusion

Dự án này cung cấp một foundation mạnh mẽ cho việc học và phát triển ứng dụng NestJS với TypeScript. From basic CRUD operations đến advanced real-time features, bạn sẽ có một understanding toàn diện về modern Node.js development.

**Key Takeaways:**
- 🎯 **Type Safety**: TypeScript giúp catch errors sớm
- 🏗️ **Modular Architecture**: Scalable và maintainable code
- 🔒 **Security**: Authentication và authorization patterns
- ⚡ **Performance**: Caching và optimization techniques
- 🔄 **Real-time**: WebSocket implementation
- 🛡️ **Reliability**: Comprehensive error handling

Happy coding! 🚀✨
