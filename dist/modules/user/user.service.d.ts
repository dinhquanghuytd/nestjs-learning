import { IUserResponse, IUserService, IPaginatedResponse, UserStatus, UserRole } from './interfaces/user.interface';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
export declare class UserService implements IUserService {
    private users;
    create(userData: CreateUserDto): Promise<IUserResponse>;
    findAll(query: QueryUserDto): Promise<IPaginatedResponse<IUserResponse>>;
    findById(id: string): Promise<IUserResponse | null>;
    findByEmail(email: string): Promise<IUserResponse | null>;
    update(id: string, userData: UpdateUserDto): Promise<IUserResponse>;
    delete(id: string): Promise<boolean>;
    softDelete(id: string): Promise<IUserResponse>;
    restore(id: string): Promise<IUserResponse>;
    getStatistics(): Promise<{
        total: number;
        byStatus: Record<UserStatus, number>;
        byRole: Record<UserRole, number>;
        recentUsers: IUserResponse[];
    }>;
    private transformToResponse;
    bulkUpdateStatus(userIds: string[], status: UserStatus): Promise<IUserResponse[]>;
}
