import { IMessage, IRoom, IConnectedUser, IChatService, IChatStatistics, CreateMessageDto, CreateRoomDto } from './interfaces/chat.interface';
export declare class ChatService implements IChatService {
    private messages;
    private rooms;
    private connectedUsers;
    private userSockets;
    constructor();
    private initializeDefaultRoom;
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
    connectUser(socketId: string, userId: string, username: string): Promise<IConnectedUser>;
    disconnectUser(socketId: string): Promise<void>;
    addUserToRoom(socketId: string, roomId: string): Promise<void>;
    removeUserFromRoom(socketId: string, roomId: string): Promise<void>;
    getStatistics(): Promise<IChatStatistics>;
}
