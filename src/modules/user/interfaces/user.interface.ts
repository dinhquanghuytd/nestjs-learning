/**
 * User Interfaces & Types
 * 
 * TypeScript Advanced Concepts:
 * - Interfaces: Contract definition
 * - Union Types: Multiple possible types
 * - Enum: Named constants
 * - Optional properties: ?
 * - Readonly properties
 * - Generic types: T, K, V
 * - Utility types: Partial, Pick, Omit
 */

// Enum for User Status
export enum UserStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
}

// Enum for User Role
export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

// Base User Interface
export interface IUser {
  readonly id: string;
  email: string;
  username: string;
  firstName?: string; // Optional property
  lastName?: string;
  avatar?: string;
  status: UserStatus;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

// User Creation Interface (omit auto-generated fields)
export interface ICreateUser {
  email: string;
  username: string;
  password: string;
  firstName?: string;
  lastName?: string;
  role?: UserRole; // Optional, default to USER
}

// User Update Interface (all optional except id)
export interface IUpdateUser {
  readonly id: string;
  email?: string;
  username?: string;
  firstName?: string;
  lastName?: string;
  avatar?: string;
  status?: UserStatus;
  role?: UserRole;
}

// User Query Interface for filtering
export interface IUserQuery {
  page?: number;
  limit?: number;
  status?: UserStatus;
  role?: UserRole;
  search?: string; // Search in email, username, firstName, lastName
  sortBy?: keyof IUser;
  sortOrder?: 'ASC' | 'DESC';
}

// User Response Interface (exclude sensitive data)
export interface IUserResponse extends Omit<IUser, 'password'> {
  fullName?: string; // Computed property
}

// Paginated Response Generic Type
export interface IPaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

// User Service Interface (Repository Pattern)
export interface IUserService {
  create(userData: ICreateUser): Promise<IUserResponse>;
  findAll(query: IUserQuery): Promise<IPaginatedResponse<IUserResponse>>;
  findById(id: string): Promise<IUserResponse | null>;
  findByEmail(email: string): Promise<IUserResponse | null>;
  update(id: string, userData: Partial<IUpdateUser>): Promise<IUserResponse>;
  delete(id: string): Promise<boolean>;
  softDelete(id: string): Promise<IUserResponse>;
  restore(id: string): Promise<IUserResponse>;
}

// Type Aliases for common patterns
export type UserId = string;
export type UserEmail = string;
export type UserCreateData = Omit<ICreateUser, 'id'>;
export type UserUpdateData = Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>;

// Conditional Types Example
export type UserWithRole<T extends UserRole> = T extends UserRole.ADMIN
  ? IUser & { permissions: string[] }
  : IUser;

// Mapped Types Example
export type UserPartialUpdate = {
  [K in keyof IUser]?: IUser[K];
};

// Template Literal Types
export type UserEventType = `user.${string}`;
export type UserEvents = 
  | 'user.created'
  | 'user.updated'  
  | 'user.deleted'
  | 'user.login'
  | 'user.logout';

// Generic Event Interface
export interface IUserEvent<T = any> {
  type: UserEvents;
  userId: UserId;
  timestamp: Date;
  data?: T;
}

// Type Guards
export function isValidUserStatus(status: string): status is UserStatus {
  return Object.values(UserStatus).includes(status as UserStatus);
}

export function isValidUserRole(role: string): role is UserRole {
  return Object.values(UserRole).includes(role as UserRole);
}

// Utility type for API responses
export type ApiResponse<T> = {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  timestamp: string;
};
