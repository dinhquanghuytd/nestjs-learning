"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const user_interface_1 = require("./interfaces/user.interface");
let UserService = class UserService {
    constructor() {
        this.users = [
            {
                id: (0, uuid_1.v4)(),
                email: 'admin@example.com',
                username: 'admin',
                firstName: 'System',
                lastName: 'Administrator',
                status: user_interface_1.UserStatus.ACTIVE,
                role: user_interface_1.UserRole.ADMIN,
                createdAt: new Date(),
                updatedAt: new Date(),
                lastLoginAt: new Date(),
            },
            {
                id: (0, uuid_1.v4)(),
                email: 'user@example.com',
                username: 'testuser',
                firstName: 'Test',
                lastName: 'User',
                status: user_interface_1.UserStatus.ACTIVE,
                role: user_interface_1.UserRole.USER,
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ];
    }
    async create(userData) {
        const existingUserByEmail = await this.findByEmail(userData.email);
        if (existingUserByEmail) {
            throw new common_1.ConflictException('Email already exists');
        }
        const existingUserByUsername = this.users.find(user => user.username === userData.username);
        if (existingUserByUsername) {
            throw new common_1.ConflictException('Username already exists');
        }
        const newUser = {
            id: (0, uuid_1.v4)(),
            email: userData.email,
            username: userData.username,
            firstName: userData.firstName,
            lastName: userData.lastName,
            status: user_interface_1.UserStatus.ACTIVE,
            role: userData.role || user_interface_1.UserRole.USER,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.users.push(newUser);
        return this.transformToResponse(newUser);
    }
    async findAll(query) {
        let filteredUsers = [...this.users];
        if (query.status) {
            filteredUsers = filteredUsers.filter(user => user.status === query.status);
        }
        if (query.role) {
            filteredUsers = filteredUsers.filter(user => user.role === query.role);
        }
        if (query.search) {
            const searchLower = query.search.toLowerCase();
            filteredUsers = filteredUsers.filter(user => user.email.toLowerCase().includes(searchLower) ||
                user.username.toLowerCase().includes(searchLower) ||
                user.firstName?.toLowerCase().includes(searchLower) ||
                user.lastName?.toLowerCase().includes(searchLower));
        }
        if (query.sortBy && query.sortBy in filteredUsers[0]) {
            filteredUsers.sort((a, b) => {
                const aValue = a[query.sortBy];
                const bValue = b[query.sortBy];
                if (query.sortOrder === 'ASC') {
                    return aValue > bValue ? 1 : -1;
                }
                else {
                    return aValue < bValue ? 1 : -1;
                }
            });
        }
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
    async findById(id) {
        const user = this.users.find(user => user.id === id);
        return user ? this.transformToResponse(user) : null;
    }
    async findByEmail(email) {
        const user = this.users.find(user => user.email === email);
        return user ? this.transformToResponse(user) : null;
    }
    async update(id, userData) {
        const userIndex = this.users.findIndex(user => user.id === id);
        if (userIndex === -1) {
            throw new common_1.NotFoundException('User not found');
        }
        if (userData.email) {
            const existingUser = this.users.find(user => user.email === userData.email && user.id !== id);
            if (existingUser) {
                throw new common_1.ConflictException('Email already exists');
            }
        }
        if (userData.username) {
            const existingUser = this.users.find(user => user.username === userData.username && user.id !== id);
            if (existingUser) {
                throw new common_1.ConflictException('Username already exists');
            }
        }
        const updatedUser = {
            ...this.users[userIndex],
            ...userData,
            updatedAt: new Date(),
        };
        this.users[userIndex] = updatedUser;
        return this.transformToResponse(updatedUser);
    }
    async delete(id) {
        const userIndex = this.users.findIndex(user => user.id === id);
        if (userIndex === -1) {
            throw new common_1.NotFoundException('User not found');
        }
        this.users.splice(userIndex, 1);
        return true;
    }
    async softDelete(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.update(id, { status: user_interface_1.UserStatus.INACTIVE });
    }
    async restore(id) {
        const user = await this.findById(id);
        if (!user) {
            throw new common_1.NotFoundException('User not found');
        }
        return this.update(id, { status: user_interface_1.UserStatus.ACTIVE });
    }
    async getStatistics() {
        const total = this.users.length;
        const byStatus = this.users.reduce((acc, user) => {
            acc[user.status] = (acc[user.status] || 0) + 1;
            return acc;
        }, {});
        const byRole = this.users.reduce((acc, user) => {
            acc[user.role] = (acc[user.role] || 0) + 1;
            return acc;
        }, {});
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
    transformToResponse(user) {
        const { ...userResponse } = user;
        const response = userResponse;
        if (user.firstName && user.lastName) {
            response.fullName = `${user.firstName} ${user.lastName}`;
        }
        return response;
    }
    async bulkUpdateStatus(userIds, status) {
        if (!(0, user_interface_1.isValidUserStatus)(status)) {
            throw new common_1.BadRequestException('Invalid user status');
        }
        const updatedUsers = [];
        for (const id of userIds) {
            try {
                const updatedUser = await this.update(id, { status });
                updatedUsers.push(updatedUser);
            }
            catch (error) {
                console.warn(`Failed to update user ${id}:`, error);
            }
        }
        return updatedUsers;
    }
};
exports.UserService = UserService;
exports.UserService = UserService = __decorate([
    (0, common_1.Injectable)()
], UserService);
//# sourceMappingURL=user.service.js.map