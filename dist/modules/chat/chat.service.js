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
exports.ChatService = void 0;
const common_1 = require("@nestjs/common");
const uuid_1 = require("uuid");
const chat_interface_1 = require("./interfaces/chat.interface");
let ChatService = class ChatService {
    constructor() {
        this.messages = new Map();
        this.rooms = new Map();
        this.connectedUsers = new Map();
        this.userSockets = new Map();
        this.initializeDefaultRoom();
    }
    initializeDefaultRoom() {
        const defaultRoom = {
            id: 'general',
            name: 'General Chat',
            type: chat_interface_1.RoomType.PUBLIC,
            description: 'Welcome to the general chat room!',
            ownerId: 'system',
            members: [],
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.rooms.set(defaultRoom.id, defaultRoom);
        this.messages.set(defaultRoom.id, []);
        const welcomeMessage = {
            id: (0, uuid_1.v4)(),
            content: 'Welcome to the chat! 👋',
            type: chat_interface_1.MessageType.SYSTEM,
            senderId: 'system',
            senderUsername: 'System',
            roomId: defaultRoom.id,
            timestamp: new Date(),
        };
        this.messages.get(defaultRoom.id)?.push(welcomeMessage);
    }
    async createMessage(data, senderId) {
        const room = this.rooms.get(data.roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        const sender = Array.from(this.connectedUsers.values())
            .find(user => user.userId === senderId);
        if (!sender) {
            throw new Error('Sender not found or not connected');
        }
        const message = {
            id: (0, uuid_1.v4)(),
            content: data.content,
            type: data.type || chat_interface_1.MessageType.TEXT,
            senderId,
            senderUsername: sender.username,
            roomId: data.roomId,
            timestamp: new Date(),
            replyTo: data.replyTo,
            metadata: data.metadata,
        };
        if (!this.messages.has(data.roomId)) {
            this.messages.set(data.roomId, []);
        }
        this.messages.get(data.roomId)?.push(message);
        room.lastActivity = new Date();
        this.rooms.set(data.roomId, room);
        return message;
    }
    async getMessages(roomId, page = 1, limit = 50) {
        const roomMessages = this.messages.get(roomId) || [];
        const sortedMessages = roomMessages
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
        const startIndex = (page - 1) * limit;
        const endIndex = startIndex + limit;
        return sortedMessages.slice(startIndex, endIndex).reverse();
    }
    async editMessage(messageId, content, userId) {
        for (const [roomId, messages] of this.messages.entries()) {
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            if (messageIndex !== -1) {
                const message = messages[messageIndex];
                if (message.senderId !== userId) {
                    throw new Error('You can only edit your own messages');
                }
                message.content = content;
                message.edited = true;
                message.editedAt = new Date();
                messages[messageIndex] = message;
                return message;
            }
        }
        throw new Error('Message not found');
    }
    async deleteMessage(messageId, userId) {
        for (const [roomId, messages] of this.messages.entries()) {
            const messageIndex = messages.findIndex(msg => msg.id === messageId);
            if (messageIndex !== -1) {
                const message = messages[messageIndex];
                const room = this.rooms.get(roomId);
                const isOwner = message.senderId === userId;
                const isRoomOwner = room?.ownerId === userId;
                if (!isOwner && !isRoomOwner) {
                    throw new Error('You can only delete your own messages or you must be room owner');
                }
                messages.splice(messageIndex, 1);
                return true;
            }
        }
        throw new Error('Message not found');
    }
    async createRoom(data, ownerId) {
        const room = {
            id: (0, uuid_1.v4)(),
            name: data.name,
            type: data.type,
            description: data.description,
            ownerId,
            members: [ownerId],
            maxMembers: data.maxMembers,
            isActive: true,
            createdAt: new Date(),
            updatedAt: new Date(),
        };
        this.rooms.set(room.id, room);
        this.messages.set(room.id, []);
        return room;
    }
    async getRooms(userId) {
        return Array.from(this.rooms.values())
            .filter(room => room.type === chat_interface_1.RoomType.PUBLIC ||
            room.members.includes(userId))
            .sort((a, b) => b.lastActivity?.getTime() || 0 - (a.lastActivity?.getTime() || 0));
    }
    async joinRoom(roomId, userId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        if (room.members.includes(userId)) {
            return room;
        }
        if (room.maxMembers && room.members.length >= room.maxMembers) {
            throw new Error('Room is full');
        }
        room.members.push(userId);
        room.updatedAt = new Date();
        this.rooms.set(roomId, room);
        return room;
    }
    async leaveRoom(roomId, userId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            throw new Error('Room not found');
        }
        room.members = room.members.filter(memberId => memberId !== userId);
        room.updatedAt = new Date();
        this.rooms.set(roomId, room);
        return room;
    }
    async getOnlineUsers(roomId) {
        let users = Array.from(this.connectedUsers.values())
            .filter(user => user.isOnline);
        if (roomId) {
            const room = this.rooms.get(roomId);
            if (room) {
                users = users.filter(user => room.members.includes(user.userId));
            }
        }
        return users;
    }
    async getUserRooms(userId) {
        return this.getRooms(userId);
    }
    async connectUser(socketId, userId, username) {
        const connectedUser = {
            id: (0, uuid_1.v4)(),
            socketId,
            userId,
            username,
            rooms: [],
            lastSeen: new Date(),
            isOnline: true,
        };
        this.connectedUsers.set(socketId, connectedUser);
        if (!this.userSockets.has(userId)) {
            this.userSockets.set(userId, []);
        }
        this.userSockets.get(userId)?.push(socketId);
        return connectedUser;
    }
    async disconnectUser(socketId) {
        const user = this.connectedUsers.get(socketId);
        if (user) {
            user.isOnline = false;
            user.lastSeen = new Date();
            this.connectedUsers.delete(socketId);
            const userSockets = this.userSockets.get(user.userId);
            if (userSockets) {
                const index = userSockets.indexOf(socketId);
                if (index > -1) {
                    userSockets.splice(index, 1);
                }
                if (userSockets.length === 0) {
                    this.userSockets.delete(user.userId);
                }
            }
        }
    }
    async addUserToRoom(socketId, roomId) {
        const user = this.connectedUsers.get(socketId);
        if (user && !user.rooms.includes(roomId)) {
            user.rooms.push(roomId);
            this.connectedUsers.set(socketId, user);
        }
    }
    async removeUserFromRoom(socketId, roomId) {
        const user = this.connectedUsers.get(socketId);
        if (user) {
            user.rooms = user.rooms.filter(id => id !== roomId);
            this.connectedUsers.set(socketId, user);
        }
    }
    async getStatistics() {
        const totalMessages = Array.from(this.messages.values())
            .reduce((sum, messages) => sum + messages.length, 0);
        const totalRooms = this.rooms.size;
        const totalConnectedUsers = this.connectedUsers.size;
        const onlineUsers = Array.from(this.connectedUsers.values())
            .filter(user => user.isOnline).length;
        const messagesByType = Array.from(this.messages.values())
            .flat()
            .reduce((acc, message) => {
            acc[message.type] = (acc[message.type] || 0) + 1;
            return acc;
        }, {});
        const roomsByType = Array.from(this.rooms.values())
            .reduce((acc, room) => {
            acc[room.type] = (acc[room.type] || 0) + 1;
            return acc;
        }, {});
        const recentMessages = Array.from(this.messages.values())
            .flat()
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, 10);
        const activeRooms = Array.from(this.rooms.values())
            .filter(room => room.isActive)
            .sort((a, b) => (b.lastActivity?.getTime() || 0) - (a.lastActivity?.getTime() || 0))
            .slice(0, 5);
        return {
            totalMessages,
            totalRooms,
            totalUsers: totalConnectedUsers,
            onlineUsers,
            messagesByType,
            roomsByType,
            recentMessages,
            activeRooms,
        };
    }
};
exports.ChatService = ChatService;
exports.ChatService = ChatService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [])
], ChatService);
//# sourceMappingURL=chat.service.js.map