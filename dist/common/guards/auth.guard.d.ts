import { CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
export declare const ROLES_KEY = "roles";
export declare const Roles: (...roles: string[]) => (target: any, key?: string, descriptor?: PropertyDescriptor) => void;
export declare class AuthGuard implements CanActivate {
    private reflector;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean>;
    private extractTokenFromHeader;
    private validateToken;
    private validateRoles;
}
export declare class WsJwtGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean | Promise<boolean>;
    private validateWsToken;
}
export declare class OptionalAuthGuard implements CanActivate {
    private reflector;
    constructor(reflector: Reflector);
    canActivate(context: ExecutionContext): boolean;
    private extractTokenFromHeader;
    private validateToken;
}
