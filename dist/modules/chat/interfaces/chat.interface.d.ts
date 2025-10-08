export declare enum MessageType {
    TEXT = "text",
    IMAGE = "image",
    FILE = "file",
    SYSTEM = "system"
}
export declare enum RoomType {
    PUBLIC = "public",
    PRIVATE = "private",
    GROUP = "group"
}
export interface IMessage {
    id: string;
    content: string;
    type: MessageType;
    senderId: string;
    senderUsername: string;
    roomId: string;
    timestamp: Date;
    edited?: boolean;
    editedAt?: Date;
    replyTo?: string;
    metadata?: Record<string, any>;
}
export interface IRoom {
    id: string;
    name: string;
    type: RoomType;
    description?: string;
    ownerId: string;
    members: string[];
    maxMembers?: number;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
    lastActivity?: Date;
}
export interface IConnectedUser {
    id: string;
    socketId: string;
    userId: string;
    username: string;
    rooms: string[];
    lastSeen: Date;
    isOnline: boolean;
}
export type ServerEvents = {
    'user:join': (data: {
        roomId: string;
        userId: string;
    }) => void;
    'user:leave': (data: {
        roomId: string;
        userId: string;
    }) => void;
    'message:send': (data: CreateMessageDto) => void;
    'message:edit': (data: {
        messageId: string;
        content: string;
    }) => void;
    'message:delete': (data: {
        messageId: string;
    }) => void;
    'room:create': (data: CreateRoomDto) => void;
    'room:join': (data: {
        roomId: string;
    }) => void;
    'room:leave': (data: {
        roomId: string;
    }) => void;
    'typing:start': (data: {
        roomId: string;
    }) => void;
    'typing:stop': (data: {
        roomId: string;
    }) => void;
};
export type ClientEvents = {
    'message:new': (message: IMessage) => void;
    'message:updated': (message: IMessage) => void;
    'message:deleted': (data: {
        messageId: string;
        roomId: string;
    }) => void;
    'user:joined': (data: {
        user: IConnectedUser;
        roomId: string;
    }) => void;
    'user:left': (data: {
        userId: string;
        roomId: string;
    }) => void;
    'users:online': (users: IConnectedUser[]) => void;
    'room:created': (room: IRoom) => void;
    'room:updated': (room: IRoom) => void;
    'typing:user': (data: {
        userId: string;
        username: string;
        roomId: string;
    }) => void;
    'typing:stopped': (data: {
        userId: string;
        roomId: string;
    }) => void;
    'error': (error: {
        message: string;
        code?: string;
    }) => void;
};
export interface ISocketData {
    userId: string;
    username: string;
}
export interface CreateMessageDto {
    content: string;
    type?: MessageType;
    roomId: string;
    replyTo?: string;
    metadata?: Record<string, any>;
}
export interface CreateRoomDto {
    name: string;
    type: RoomType;
    description?: string;
    maxMembers?: number;
    isPrivate?: boolean;
}
export interface JoinRoomDto {
    roomId: string;
    password?: string;
}
export interface SocketResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: string;
}
export interface IChatStatistics {
    totalMessages: number;
    totalRooms: number;
    totalUsers: number;
    onlineUsers: number;
    messagesByType: Record<MessageType, number>;
    roomsByType: Record<RoomType, number>;
    recentMessages: IMessage[];
    activeRooms: IRoom[];
}
export type EventHandler<T = any> = (data: T) => Promise<void> | void;
export type SocketEventMap = {
    [K in keyof ServerEvents]: EventHandler<Parameters<ServerEvents[K]>[0]>;
};
export type MessageCreateData = Omit<IMessage, 'id' | 'timestamp' | 'edited' | 'editedAt'>;
export type MessageUpdateData = Partial<Pick<IMessage, 'content' | 'metadata'>>;
export type RoomCreateData = Omit<IRoom, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity'>;
export type RoomUpdateData = Partial<Pick<IRoom, 'name' | 'description' | 'maxMembers'>>;
export declare function isValidMessageType(type: string): type is MessageType;
export declare function isValidRoomType(type: string): type is RoomType;
export interface IEventValidator<T> {
    validate(data: T): {
        isValid: boolean;
        errors?: string[];
    };
}
export interface IChatService {
    createMessage(data: CreateMessageDto, senderId: string): Promise<IMessage>;
    getMessages(roomId: string, page?: number, limit?: number): Promise<IMessage[]>;
    editMessage(messageId: string, content: string, userId: string): Promise<IMessage>;
    deleteMessage(messageId: string, userId: string): Promise<boolean>;
    createRoom(data: CreateRoomDto, ownerId: string): Promise<IRoom>;
    getRooms(userId: string): Promise<IRoom[]>;
    joinRoom(roomId: string, userId: string): Promise<IRoom>;
    leaveRoom(roomId: string, userId: string): Promise<IRoom>;
    getOnlineUsers(roomId?: string): Promise<IConnectedUser[]>;
    getUserRooms(userId: string): Promise<IRoom[]>;
}
