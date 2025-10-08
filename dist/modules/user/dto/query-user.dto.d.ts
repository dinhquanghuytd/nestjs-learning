import { UserStatus, UserRole } from '../interfaces/user.interface';
export declare class QueryUserDto {
    page?: number;
    limit?: number;
    status?: UserStatus;
    role?: UserRole;
    search?: string;
    sortBy?: string;
    sortOrder?: 'ASC' | 'DESC';
}
