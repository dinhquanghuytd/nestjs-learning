import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  IUser,
  IUserResponse,
  IUserService,
  IPaginatedResponse,
  UserStatus,
  UserRole,
  isValidUserStatus,
  isValidUserRole,
} from './interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';

/**
 * User Service - Business Logic Layer
 * 
 * TypeScript Advanced Concepts:
 * - Generics: <T>, <K extends keyof T>
 * - Promise types: Promise<T>
 * - Array methods with type safety
 * - Optional chaining (?.)
 * - Nullish coalescing (??)
 * - Type assertions (as)
 * - Union types
 * - Async/await patterns
 */
@Injectable()
export class UserService implements IUserService {
  // In-memory storage (in real app, this would be database)
  private users: IUser[] = [
    {
      id: uuidv4(),
      email: 'admin@example.com',
      username: 'admin',
      firstName: 'System',
      lastName: 'Administrator',
      status: UserStatus.ACTIVE,
      role: UserRole.ADMIN,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastLoginAt: new Date(),
    },
    {
      id: uuidv4(),
      email: 'user@example.com',
      username: 'testuser',
      firstName: 'Test',
      lastName: 'User',
      status: UserStatus.ACTIVE,
      role: UserRole.USER,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  /**
   * Create new user
   * Generic type constraint example
   */
  async create(userData: CreateUserDto): Promise<IUserResponse> {
    // Check email uniqueness
    const existingUserByEmail = await this.findByEmail(userData.email);
    if (existingUserByEmail) {
      throw new ConflictException('Email already exists');
    }

    // Check username uniqueness
    const existingUserByUsername = this.users.find(
      user => user.username === userData.username
    );
    if (existingUserByUsername) {
      throw new ConflictException('Username already exists');
    }

    // Create user entity
    const newUser: IUser = {
      id: uuidv4(),
      email: userData.email,
      username: userData.username,
      firstName: userData.firstName,
      lastName: userData.lastName,
      status: UserStatus.ACTIVE,
      role: userData.role || UserRole.USER,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.push(newUser);
    return this.transformToResponse(newUser);
  }

  /**
   * Find all users with filtering and pagination
   * Advanced array filtering with TypeScript
   */
  async findAll(query: QueryUserDto): Promise<IPaginatedResponse<IUserResponse>> {
    let filteredUsers = [...this.users];

    // Apply filters
    if (query.status) {
      filteredUsers = filteredUsers.filter(user => user.status === query.status);
    }

    if (query.role) {
      filteredUsers = filteredUsers.filter(user => user.role === query.role);
    }

    if (query.search) {
      const searchLower = query.search.toLowerCase();
      filteredUsers = filteredUsers.filter(user =>
        user.email.toLowerCase().includes(searchLower) ||
        user.username.toLowerCase().includes(searchLower) ||
        user.firstName?.toLowerCase().includes(searchLower) ||
        user.lastName?.toLowerCase().includes(searchLower)
      );
    }

    // Apply sorting
    if (query.sortBy && query.sortBy in filteredUsers[0]) {
      filteredUsers.sort((a, b) => {
        const aValue = a[query.sortBy as keyof IUser];
        const bValue = b[query.sortBy as keyof IUser];
        
        if (query.sortOrder === 'ASC') {
          return aValue > bValue ? 1 : -1;
        } else {
          return aValue < bValue ? 1 : -1;
        }
      });
    }

    // Apply pagination
    const page = query.page || 1;
    const limit = query.limit || 10;
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    const paginatedUsers = filteredUsers.slice(startIndex, endIndex);
    const total = filteredUsers.length;
    const totalPages = Math.ceil(total / limit);

    return {
      data: paginatedUsers.map(user => this.transformToResponse(user)),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  /**
   * Find user by ID with optional chaining
   */
  async findById(id: string): Promise<IUserResponse | null> {
    const user = this.users.find(user => user.id === id);
    return user ? this.transformToResponse(user) : null;
  }

  /**
   * Find user by email
   */
  async findByEmail(email: string): Promise<IUserResponse | null> {
    const user = this.users.find(user => user.email === email);
    return user ? this.transformToResponse(user) : null;
  }

  /**
   * Update user with partial data
   * Utility types: Partial<T>
   */
  async update(id: string, userData: UpdateUserDto): Promise<IUserResponse> {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new NotFoundException('User not found');
    }

    // Check email uniqueness if updating email
    if (userData.email) {
      const existingUser = this.users.find(
        user => user.email === userData.email && user.id !== id
      );
      if (existingUser) {
        throw new ConflictException('Email already exists');
      }
    }

    // Check username uniqueness if updating username
    if (userData.username) {
      const existingUser = this.users.find(
        user => user.username === userData.username && user.id !== id
      );
      if (existingUser) {
        throw new ConflictException('Username already exists');
      }
    }

    // Update user
    const updatedUser = {
      ...this.users[userIndex],
      ...userData,
      updatedAt: new Date(),
    };

    this.users[userIndex] = updatedUser;
    return this.transformToResponse(updatedUser);
  }

  /**
   * Hard delete user
   */
  async delete(id: string): Promise<boolean> {
    const userIndex = this.users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new NotFoundException('User not found');
    }

    this.users.splice(userIndex, 1);
    return true;
  }

  /**
   * Soft delete user (change status to inactive)
   */
  async softDelete(id: string): Promise<IUserResponse> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.update(id, { status: UserStatus.INACTIVE });
  }

  /**
   * Restore soft deleted user
   */
  async restore(id: string): Promise<IUserResponse> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.update(id, { status: UserStatus.ACTIVE });
  }

  /**
   * Get user statistics
   * Object manipulation with TypeScript
   */
  async getStatistics(): Promise<{
    total: number;
    byStatus: Record<UserStatus, number>;
    byRole: Record<UserRole, number>;
    recentUsers: IUserResponse[];
  }> {
    const total = this.users.length;
    
    // Count by status
    const byStatus = this.users.reduce(
      (acc, user) => {
        acc[user.status] = (acc[user.status] || 0) + 1;
        return acc;
      },
      {} as Record<UserStatus, number>
    );

    // Count by role
    const byRole = this.users.reduce(
      (acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      },
      {} as Record<UserRole, number>
    );

    // Recent users (last 5)
    const recentUsers = this.users
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 5)
      .map(user => this.transformToResponse(user));

    return {
      total,
      byStatus,
      byRole,
      recentUsers,
    };
  }

  /**
   * Private helper method to transform User to UserResponse
   * Omit pattern implementation
   */
  private transformToResponse(user: IUser): IUserResponse {
    const { ...userResponse } = user;
    
    // Add computed properties
    const response = userResponse as IUserResponse;
    if (user.firstName && user.lastName) {
      response.fullName = `${user.firstName} ${user.lastName}`;
    }

    return response;
  }

  /**
   * Bulk operations example
   * Array manipulation with type safety
   */
  async bulkUpdateStatus(
    userIds: string[],
    status: UserStatus
  ): Promise<IUserResponse[]> {
    if (!isValidUserStatus(status)) {
      throw new BadRequestException('Invalid user status');
    }

    const updatedUsers: IUserResponse[] = [];
    
    for (const id of userIds) {
      try {
        const updatedUser = await this.update(id, { status });
        updatedUsers.push(updatedUser);
      } catch (error) {
        // Continue with other users if one fails
        console.warn(`Failed to update user ${id}:`, error);
      }
    }

    return updatedUsers;
  }
}
