import { OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect } from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
interface CreateMessageDto {
    content: string;
    roomId: string;
    type?: string;
}
interface SocketResponse {
    success: boolean;
    message: string;
    data?: any;
    error?: string;
}
export declare class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
    private readonly chatService;
    server: Server;
    private readonly logger;
    constructor(chatService: ChatService);
    afterInit(server: Server): void;
    handleConnection(client: Socket): Promise<void>;
    handleDisconnect(client: Socket): Promise<void>;
    handleMessage(data: CreateMessageDto, client: Socket): Promise<SocketResponse>;
    handleJoinRoom(data: {
        roomId: string;
    }, client: Socket): Promise<SocketResponse>;
    handleLeaveRoom(data: {
        roomId: string;
    }, client: Socket): Promise<SocketResponse>;
    handleTypingStart(data: {
        roomId: string;
    }, client: Socket): Promise<void>;
    handleTypingStop(data: {
        roomId: string;
    }, client: Socket): Promise<void>;
    private getErrorMessage;
}
export {};
