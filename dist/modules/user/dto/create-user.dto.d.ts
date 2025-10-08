import { UserRole } from '../interfaces/user.interface';
export declare class CreateUserDto {
    email: string;
    username: string;
    password: string;
    firstName?: string;
    lastName?: string;
    role?: UserRole;
}
