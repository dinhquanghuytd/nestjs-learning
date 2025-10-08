import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayInit,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { ChatService } from './chat.service';

/**
 * Chat Gateway - Simplified WebSocket Handler
 * 
 * TypeScript & NestJS WebSocket Concepts:
 * - WebSocket Gateway implementation
 * - Real-time bi-directional communication
 * - Event-driven architecture
 * - Type-safe event handlers
 */

interface CreateMessageDto {
  content: string;
  roomId: string;
  type?: string;
}

interface CreateRoomDto {
  name: string;
  type: string;
  description?: string;
}

interface SocketResponse {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'http://localhost:3001'],
    credentials: true,
  },
  namespace: '/chat',
})
export class ChatGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly chatService: ChatService) {}

  /**
   * Gateway initialization
   */
  afterInit(server: Server): void {
    this.logger.log('🔥 Chat WebSocket Gateway initialized');
  }

  /**
   * Handle client connection
   */
  async handleConnection(client: Socket): Promise<void> {
    try {
      const userId = client.handshake.query.userId as string;
      const username = client.handshake.query.username as string;

      if (!userId || !username) {
        this.logger.warn(`Connection rejected - missing credentials: ${client.id}`);
        client.disconnect();
        return;
      }

      // Store user data in socket
      client.data = { userId, username };

      // Join default room
      await client.join('general');

      this.logger.log(`User connected: ${username} (${userId})`);
    } catch (error) {
      this.logger.error(`Connection error: ${this.getErrorMessage(error)}`);
      client.disconnect();
    }
  }

  /**
   * Handle client disconnection
   */
  async handleDisconnect(client: Socket): Promise<void> {
    try {
      const { userId, username } = client.data || {};
      
      if (userId) {
        this.logger.log(`User disconnected: ${username} (${userId})`);
      }
    } catch (error) {
      this.logger.error(`Disconnection error: ${this.getErrorMessage(error)}`);
    }
  }

  /**
   * Handle sending messages
   */
  @SubscribeMessage('message:send')
  async handleMessage(
    @MessageBody() data: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ): Promise<SocketResponse> {
    try {
      const { userId } = client.data || {};
      
      if (!userId) {
        return {
          success: false,
          message: 'User not authenticated',
        };
      }

      // Create simple message object
      const message = {
        id: Date.now().toString(),
        content: data.content,
        senderId: userId,
        roomId: data.roomId,
        timestamp: new Date(),
      };

      // Emit to all users in the room
      this.server.to(data.roomId).emit('message:new', message);

      return {
        success: true,
        message: 'Message sent successfully',
        data: message,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send message',
        error: this.getErrorMessage(error),
      };
    }
  }

  /**
   * Handle joining rooms
   */
  @SubscribeMessage('room:join')
  async handleJoinRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<SocketResponse> {
    try {
      const { userId } = client.data || {};
      
      if (!userId) {
        return {
          success: false,
          message: 'User not authenticated',
        };
      }

      // Join Socket.IO room
      await client.join(data.roomId);

      return {
        success: true,
        message: 'Joined room successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to join room',
        error: this.getErrorMessage(error),
      };
    }
  }

  /**
   * Handle leaving rooms
   */
  @SubscribeMessage('room:leave')
  async handleLeaveRoom(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<SocketResponse> {
    try {
      // Leave Socket.IO room
      await client.leave(data.roomId);

      return {
        success: true,
        message: 'Left room successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to leave room',
        error: this.getErrorMessage(error),
      };
    }
  }

  /**
   * Handle typing start
   */
  @SubscribeMessage('typing:start')
  async handleTypingStart(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const { userId, username } = client.data || {};
    
    if (userId && username) {
      client.to(data.roomId).emit('typing:user', {
        userId,
        username,
        roomId: data.roomId,
      });
    }
  }

  /**
   * Handle typing stop
   */
  @SubscribeMessage('typing:stop')
  async handleTypingStop(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const { userId } = client.data || {};
    
    if (userId) {
      client.to(data.roomId).emit('typing:stopped', {
        userId,
        roomId: data.roomId,
      });
    }
  }

  /**
   * Helper method to safely extract error message
   */
  private getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    return 'Unknown error occurred';
  }
}
