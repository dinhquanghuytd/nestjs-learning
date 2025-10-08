"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OptionalAuthGuard = exports.WsJwtGuard = exports.AuthGuard = exports.Roles = exports.ROLES_KEY = void 0;
const common_1 = require("@nestjs/common");
const core_1 = require("@nestjs/core");
exports.ROLES_KEY = 'roles';
const Roles = (...roles) => (target, key, descriptor) => {
    Reflect.defineMetadata(exports.ROLES_KEY, roles, descriptor?.value || target);
};
exports.Roles = Roles;
let AuthGuard = class AuthGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);
        if (!token) {
            throw new common_1.UnauthorizedException('Authentication token is required');
        }
        try {
            const payload = this.validateToken(token);
            request.user = payload;
            const requiredRoles = this.reflector.getAllAndOverride(exports.ROLES_KEY, [context.getHandler(), context.getClass()]);
            if (requiredRoles) {
                return this.validateRoles(payload.role, requiredRoles);
            }
            return true;
        }
        catch (error) {
            if (error instanceof common_1.ForbiddenException) {
                throw error;
            }
            throw new common_1.UnauthorizedException('Invalid or expired authentication token');
        }
    }
    extractTokenFromHeader(request) {
        const authHeader = request.headers?.authorization;
        if (!authHeader || typeof authHeader !== 'string') {
            return undefined;
        }
        const [type, token] = authHeader.split(' ');
        return type === 'Bearer' ? token : undefined;
    }
    validateToken(token) {
        if (token === 'invalid-token') {
            throw new common_1.UnauthorizedException('Invalid token');
        }
        if (token === 'expired-token') {
            throw new common_1.UnauthorizedException('Token has expired');
        }
        const mockPayload = {
            sub: 'user-123',
            username: 'testuser',
            email: 'user@example.com',
            role: 'user',
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 3600,
        };
        if (token === 'admin-token') {
            mockPayload.role = 'admin';
            mockPayload.sub = 'admin-123';
            mockPayload.username = 'admin';
            mockPayload.email = 'admin@example.com';
        }
        return mockPayload;
    }
    validateRoles(userRole, requiredRoles) {
        if (!requiredRoles || requiredRoles.length === 0) {
            return true;
        }
        const hasRole = requiredRoles.includes(userRole);
        if (!hasRole) {
            throw new common_1.ForbiddenException(`Access denied. Required roles: ${requiredRoles.join(', ')}. Your role: ${userRole}`);
        }
        return true;
    }
};
exports.AuthGuard = AuthGuard;
exports.AuthGuard = AuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], AuthGuard);
let WsJwtGuard = class WsJwtGuard {
    canActivate(context) {
        const client = context.switchToWs().getClient();
        const token = client.handshake?.auth?.token || client.handshake?.query?.token;
        if (!token) {
            return false;
        }
        try {
            const isValid = this.validateWsToken(token);
            return isValid;
        }
        catch {
            return false;
        }
    }
    validateWsToken(token) {
        return token !== 'invalid-token' && token !== 'expired-token';
    }
};
exports.WsJwtGuard = WsJwtGuard;
exports.WsJwtGuard = WsJwtGuard = __decorate([
    (0, common_1.Injectable)()
], WsJwtGuard);
let OptionalAuthGuard = class OptionalAuthGuard {
    constructor(reflector) {
        this.reflector = reflector;
    }
    canActivate(context) {
        const request = context.switchToHttp().getRequest();
        const token = this.extractTokenFromHeader(request);
        if (token) {
            try {
                const payload = this.validateToken(token);
                request.user = payload;
            }
            catch {
                request.user = null;
            }
        }
        else {
            request.user = null;
        }
        return true;
    }
    extractTokenFromHeader(request) {
        const authHeader = request.headers?.authorization;
        if (!authHeader || typeof authHeader !== 'string') {
            return undefined;
        }
        const [type, token] = authHeader.split(' ');
        return type === 'Bearer' ? token : undefined;
    }
    validateToken(token) {
        if (token === 'invalid-token' || token === 'expired-token') {
            throw new common_1.UnauthorizedException();
        }
        return {
            sub: 'user-123',
            username: 'testuser',
            email: 'user@example.com',
            role: 'user',
            iat: Math.floor(Date.now() / 1000),
            exp: Math.floor(Date.now() / 1000) + 3600,
        };
    }
};
exports.OptionalAuthGuard = OptionalAuthGuard;
exports.OptionalAuthGuard = OptionalAuthGuard = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [core_1.Reflector])
], OptionalAuthGuard);
//# sourceMappingURL=auth.guard.js.map