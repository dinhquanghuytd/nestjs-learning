import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CacheInterceptor, CacheTTL } from '@nestjs/cache-manager';
import { ApiTags, ApiOperation, ApiResponse, ApiParam, ApiQuery } from '@nestjs/swagger';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { AuthGuard } from '../../common/guards/auth.guard';
import { LoggingInterceptor } from '../../common/interceptors/logging.interceptor';
import { IUserResponse, IPaginatedResponse, UserStatus } from './interfaces/user.interface';

/**
 * User Controller - HTTP Layer
 * 
 * TypeScript & NestJS Advanced Concepts:
 * - Generic types in return types
 * - Promise types with explicit typing
 * - HTTP status codes as enums
 * - Decorators composition
 * - API documentation with Swagger
 * - Guards for authentication
 * - Interceptors for caching and logging
 */
@ApiTags('Users')
@Controller('users')
@UseInterceptors(LoggingInterceptor)
export class UserController {
  constructor(private readonly userService: UserService) {}

  /**
   * Create new user
   * POST /api/v1/users
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new user' })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    type: 'IUserResponse',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Validation failed',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email or username already exists',
  })
  async create(@Body() createUserDto: CreateUserDto): Promise<{
    success: boolean;
    message: string;
    data: IUserResponse;
  }> {
    const user = await this.userService.create(createUserDto);
    return {
      success: true,
      message: 'User created successfully',
      data: user,
    };
  }

  /**
   * Get all users with filtering and pagination
   * GET /api/v1/users
   */
  @Get()
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(300) // Cache for 5 minutes
  @ApiOperation({ summary: 'Get all users with filtering and pagination' })
  @ApiQuery({ name: 'page', required: false, type: Number, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, type: Number, description: 'Items per page' })
  @ApiQuery({ name: 'status', required: false, enum: UserStatus, description: 'Filter by status' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search term' })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
  })
  async findAll(@Query() query: QueryUserDto): Promise<{
    success: boolean;
    message: string;
    data: IPaginatedResponse<IUserResponse>;
  }> {
    const result = await this.userService.findAll(query);
    return {
      success: true,
      message: 'Users retrieved successfully',
      data: result,
    };
  }

  /**
   * Get user by ID
   * GET /api/v1/users/:id
   */
  @Get(':id')
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(600) // Cache for 10 minutes
  @ApiOperation({ summary: 'Get user by ID' })
  @ApiParam({ name: 'id', description: 'User ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'User found',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async findById(@Param('id') id: string): Promise<{
    success: boolean;
    message: string;
    data: IUserResponse | null;
  }> {
    const user = await this.userService.findById(id);
    if (!user) {
      return {
        success: false,
        message: 'User not found',
        data: null,
      };
    }

    return {
      success: true,
      message: 'User found',
      data: user,
    };
  }

  /**
   * Update user
   * PUT /api/v1/users/:id
   */
  @Put(':id')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Update user' })
  @ApiParam({ name: 'id', description: 'User ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 409,
    description: 'Conflict - Email or username already exists',
  })
  async update(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<{
    success: boolean;
    message: string;
    data: IUserResponse;
  }> {
    const user = await this.userService.update(id, updateUserDto);
    return {
      success: true,
      message: 'User updated successfully',
      data: user,
    };
  }

  /**
   * Soft delete user (change status to inactive)
   * PATCH /api/v1/users/:id/soft-delete
   */
  @Patch(':id/soft-delete')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Soft delete user (deactivate)' })
  @ApiParam({ name: 'id', description: 'User ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'User deactivated successfully',
  })
  async softDelete(@Param('id') id: string): Promise<{
    success: boolean;
    message: string;
    data: IUserResponse;
  }> {
    const user = await this.userService.softDelete(id);
    return {
      success: true,
      message: 'User deactivated successfully',
      data: user,
    };
  }

  /**
   * Restore soft deleted user
   * PATCH /api/v1/users/:id/restore
   */
  @Patch(':id/restore')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Restore soft deleted user' })
  @ApiParam({ name: 'id', description: 'User ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'User restored successfully',
  })
  async restore(@Param('id') id: string): Promise<{
    success: boolean;
    message: string;
    data: IUserResponse;
  }> {
    const user = await this.userService.restore(id);
    return {
      success: true,
      message: 'User restored successfully',
      data: user,
    };
  }

  /**
   * Hard delete user
   * DELETE /api/v1/users/:id
   */
  @Delete(':id')
  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Permanently delete user' })
  @ApiParam({ name: 'id', description: 'User ID', type: String })
  @ApiResponse({
    status: 204,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async delete(@Param('id') id: string): Promise<void> {
    await this.userService.delete(id);
  }

  /**
   * Get user statistics
   * GET /api/v1/users/stats
   */
  @Get('stats')
  @UseGuards(AuthGuard)
  @UseInterceptors(CacheInterceptor)
  @CacheTTL(180) // Cache for 3 minutes
  @ApiOperation({ summary: 'Get user statistics' })
  @ApiResponse({
    status: 200,
    description: 'Statistics retrieved successfully',
  })
  async getStatistics(): Promise<{
    success: boolean;
    message: string;
    data: {
      total: number;
      byStatus: Record<UserStatus, number>;
      byRole: Record<string, number>;
      recentUsers: IUserResponse[];
    };
  }> {
    const stats = await this.userService.getStatistics();
    return {
      success: true,
      message: 'Statistics retrieved successfully',
      data: stats,
    };
  }

  /**
   * Bulk update user status
   * PATCH /api/v1/users/bulk-status
   */
  @Patch('bulk-status')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Bulk update user status' })
  @ApiResponse({
    status: 200,
    description: 'Users updated successfully',
  })
  async bulkUpdateStatus(@Body() body: {
    userIds: string[];
    status: UserStatus;
  }): Promise<{
    success: boolean;
    message: string;
    data: {
      updated: IUserResponse[];
      total: number;
    };
  }> {
    const updatedUsers = await this.userService.bulkUpdateStatus(
      body.userIds,
      body.status
    );
    
    return {
      success: true,
      message: `${updatedUsers.length} users updated successfully`,
      data: {
        updated: updatedUsers,
        total: updatedUsers.length,
      },
    };
  }
}
