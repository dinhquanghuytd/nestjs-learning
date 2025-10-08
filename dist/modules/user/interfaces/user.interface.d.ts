export declare enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
    PENDING = "pending",
    SUSPENDED = "suspended"
}
export declare enum UserRole {
    USER = "user",
    ADMIN = "admin",
    MODERATOR = "moderator"
}
export interface IUser {
    readonly id: string;
    email: string;
    username: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
    status: UserStatus;
    role: UserRole;
    createdAt: Date;
    updatedAt: Date;
    lastLoginAt?: Date;
}
export interface ICreateUser {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: UserRole;
}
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
export interface IUserQuery {
    page?: number;
    limit?: number;
    status?: UserStatus;
    role?: UserRole;
    search?: string;
    sortBy?: keyof IUser;
    sortOrder?: 'ASC' | 'DESC';
}
export interface IUserResponse extends Omit<IUser, 'password'> {
    fullName?: string;
}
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
export type UserId = string;
export type UserEmail = string;
export type UserCreateData = Omit<ICreateUser, 'id'>;
export type UserUpdateData = Partial<Omit<IUser, 'id' | 'createdAt' | 'updatedAt'>>;
export type UserWithRole<T extends UserRole> = T extends UserRole.ADMIN ? IUser & {
    permissions: string[];
} : IUser;
export type UserPartialUpdate = {
    [K in keyof IUser]?: IUser[K];
};
export type UserEventType = `user.${string}`;
export type UserEvents = 'user.created' | 'user.updated' | 'user.deleted' | 'user.login' | 'user.logout';
export interface IUserEvent<T = any> {
    type: UserEvents;
    userId: UserId;
    timestamp: Date;
    data?: T;
}
export declare function isValidUserStatus(status: string): status is UserStatus;
export declare function isValidUserRole(role: string): role is UserRole;
export type ApiResponse<T> = {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
    timestamp: string;
};
