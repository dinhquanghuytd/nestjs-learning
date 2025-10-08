import { CreateUserDto } from './create-user.dto';
import { UserStatus } from '../interfaces/user.interface';
declare const UpdateUserDto_base: import("@nestjs/mapped-types").MappedType<Partial<Omit<CreateUserDto, "password">>>;
export declare class UpdateUserDto extends UpdateUserDto_base {
    avatar?: string;
    status?: UserStatus;
}
export {};
