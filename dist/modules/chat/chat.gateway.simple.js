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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ChatGateway_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ChatGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const common_1 = require("@nestjs/common");
const chat_service_1 = require("./chat.service");
let ChatGateway = ChatGateway_1 = class ChatGateway {
    constructor(chatService) {
        this.chatService = chatService;
        this.logger = new common_1.Logger(ChatGateway_1.name);
    }
    afterInit(server) {
        this.logger.log('🔥 Chat WebSocket Gateway initialized');
    }
    async handleConnection(client) {
        try {
            const userId = client.handshake.query.userId;
            const username = client.handshake.query.username;
            if (!userId || !username) {
                this.logger.warn(`Connection rejected - missing credentials: ${client.id}`);
                client.disconnect();
                return;
            }
            client.data = { userId, username };
            await client.join('general');
            this.logger.log(`User connected: ${username} (${userId})`);
        }
        catch (error) {
            this.logger.error(`Connection error: ${this.getErrorMessage(error)}`);
            client.disconnect();
        }
    }
    async handleDisconnect(client) {
        try {
            const { userId, username } = client.data || {};
            if (userId) {
                this.logger.log(`User disconnected: ${username} (${userId})`);
            }
        }
        catch (error) {
            this.logger.error(`Disconnection error: ${this.getErrorMessage(error)}`);
        }
    }
    async handleMessage(data, client) {
        try {
            const { userId } = client.data || {};
            if (!userId) {
                return {
                    success: false,
                    message: 'User not authenticated',
                };
            }
            const message = {
                id: Date.now().toString(),
                content: data.content,
                senderId: userId,
                roomId: data.roomId,
                timestamp: new Date(),
            };
            this.server.to(data.roomId).emit('message:new', message);
            return {
                success: true,
                message: 'Message sent successfully',
                data: message,
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Failed to send message',
                error: this.getErrorMessage(error),
            };
        }
    }
    async handleJoinRoom(data, client) {
        try {
            const { userId } = client.data || {};
            if (!userId) {
                return {
                    success: false,
                    message: 'User not authenticated',
                };
            }
            await client.join(data.roomId);
            return {
                success: true,
                message: 'Joined room successfully',
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Failed to join room',
                error: this.getErrorMessage(error),
            };
        }
    }
    async handleLeaveRoom(data, client) {
        try {
            await client.leave(data.roomId);
            return {
                success: true,
                message: 'Left room successfully',
            };
        }
        catch (error) {
            return {
                success: false,
                message: 'Failed to leave room',
                error: this.getErrorMessage(error),
            };
        }
    }
    async handleTypingStart(data, client) {
        const { userId, username } = client.data || {};
        if (userId && username) {
            client.to(data.roomId).emit('typing:user', {
                userId,
                username,
                roomId: data.roomId,
            });
        }
    }
    async handleTypingStop(data, client) {
        const { userId } = client.data || {};
        if (userId) {
            client.to(data.roomId).emit('typing:stopped', {
                userId,
                roomId: data.roomId,
            });
        }
    }
    getErrorMessage(error) {
        if (error instanceof Error) {
            return error.message;
        }
        return 'Unknown error occurred';
    }
};
exports.ChatGateway = ChatGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ChatGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('message:send'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleMessage", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('room:join'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleJoinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('room:leave'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleLeaveRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing:start'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleTypingStart", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('typing:stop'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", Promise)
], ChatGateway.prototype, "handleTypingStop", null);
exports.ChatGateway = ChatGateway = ChatGateway_1 = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: ['http://localhost:3000', 'http://localhost:3001'],
            credentials: true,
        },
        namespace: '/chat',
    }),
    __metadata("design:paramtypes", [chat_service_1.ChatService])
], ChatGateway);
//# sourceMappingURL=chat.gateway.simple.js.map