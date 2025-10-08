import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryUserDto } from './dto/query-user.dto';
import { IUserResponse, IPaginatedResponse, UserStatus } from './interfaces/user.interface';
export declare class UserController {
    private readonly userService;
    constructor(userService: UserService);
    create(createUserDto: CreateUserDto): Promise<{
        success: boolean;
        message: string;
        data: IUserResponse;
    }>;
    findAll(query: QueryUserDto): Promise<{
        success: boolean;
        message: string;
        data: IPaginatedResponse<IUserResponse>;
    }>;
    findById(id: string): Promise<{
        success: boolean;
        message: string;
        data: IUserResponse | null;
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
        success: boolean;
        message: string;
        data: IUserResponse;
    }>;
    softDelete(id: string): Promise<{
        success: boolean;
        message: string;
        data: IUserResponse;
    }>;
    restore(id: string): Promise<{
        success: boolean;
        message: string;
        data: IUserResponse;
    }>;
    delete(id: string): Promise<void>;
    getStatistics(): Promise<{
        success: boolean;
        message: string;
        data: {
            total: number;
            byStatus: Record<UserStatus, number>;
            byRole: Record<string, number>;
            recentUsers: IUserResponse[];
        };
    }>;
    bulkUpdateStatus(body: {
        userIds: string[];
        status: UserStatus;
    }): Promise<{
        success: boolean;
        message: string;
        data: {
            updated: IUserResponse[];
            total: number;
        };
    }>;
}
