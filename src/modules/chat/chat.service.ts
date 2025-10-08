import { Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import {
  IMessage,
  IRoom,
  IConnectedUser,
  IChatService,
  IChatStatistics,
  MessageType,
  RoomType,
  CreateMessageDto,
  CreateRoomDto,
} from './interfaces/chat.interface';

/**
 * Chat Service - Business Logic for Real-time Chat
 * 
 * TypeScript Advanced Concepts:
 * - Generic service patterns
 * - Array manipulation with type safety
 * - Promise-based async operations
 * - Complex object filtering and mapping
 * - Memory management for real-time data
 */
@Injectable()
export class ChatService implements IChatService {
  // In-memory storage (in production, use Redis or Database)
  private messages: Map<string, IMessage[]> = new Map(); // roomId -> messages[]
  private rooms: Map<string, IRoom> = new Map(); // roomId -> room
  private connectedUsers: Map<string, IConnectedUser> = new Map(); // socketId -> user
  private userSockets: Map<string, string[]> = new Map(); // userId -> socketIds[]

  constructor() {
    // Initialize with a default public room
    this.initializeDefaultRoom();
  }

  /**
   * Initialize default public room
   */
  private initializeDefaultRoom(): void {
    const defaultRoom: IRoom = {
      id: 'general',
      name: 'General Chat',
      type: RoomType.PUBLIC,
      description: 'Welcome to the general chat room!',
      ownerId: 'system',
      members: [],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.rooms.set(defaultRoom.id, defaultRoom);
    this.messages.set(defaultRoom.id, []);

    // Add welcome message
    const welcomeMessage: IMessage = {
      id: uuidv4(),
      content: 'Welcome to the chat! 👋',
      type: MessageType.SYSTEM,
      senderId: 'system',
      senderUsername: 'System',
      roomId: defaultRoom.id,
      timestamp: new Date(),
    };

    this.messages.get(defaultRoom.id)?.push(welcomeMessage);
  }

  /**
   * Create new message
   */
  async createMessage(data: CreateMessageDto, senderId: string): Promise<IMessage> {
    const room = this.rooms.get(data.roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Get sender info from connected users
    const sender = Array.from(this.connectedUsers.values())
      .find(user => user.userId === senderId);
    
    if (!sender) {
      throw new Error('Sender not found or not connected');
    }

    const message: IMessage = {
      id: uuidv4(),
      content: data.content,
      type: data.type || MessageType.TEXT,
      senderId,
      senderUsername: sender.username,
      roomId: data.roomId,
      timestamp: new Date(),
      replyTo: data.replyTo,
      metadata: data.metadata,
    };

    // Add message to room
    if (!this.messages.has(data.roomId)) {
      this.messages.set(data.roomId, []);
    }
    
    this.messages.get(data.roomId)?.push(message);

    // Update room last activity
    room.lastActivity = new Date();
    this.rooms.set(data.roomId, room);

    return message;
  }

  /**
   * Get messages with pagination
   */
  async getMessages(roomId: string, page = 1, limit = 50): Promise<IMessage[]> {
    const roomMessages = this.messages.get(roomId) || [];
    
    // Sort by timestamp (newest first) and apply pagination
    const sortedMessages = roomMessages
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    
    return sortedMessages.slice(startIndex, endIndex).reverse(); // Return in chronological order
  }

  /**
   * Edit message
   */
  async editMessage(messageId: string, content: string, userId: string): Promise<IMessage> {
    // Find message across all rooms
    for (const [roomId, messages] of this.messages.entries()) {
      const messageIndex = messages.findIndex(msg => msg.id === messageId);
      
      if (messageIndex !== -1) {
        const message = messages[messageIndex];
        
        // Check ownership
        if (message.senderId !== userId) {
          throw new Error('You can only edit your own messages');
        }

        // Update message
        message.content = content;
        message.edited = true;
        message.editedAt = new Date();
        
        messages[messageIndex] = message;
        return message;
      }
    }

    throw new Error('Message not found');
  }

  /**
   * Delete message
   */
  async deleteMessage(messageId: string, userId: string): Promise<boolean> {
    // Find and remove message across all rooms
    for (const [roomId, messages] of this.messages.entries()) {
      const messageIndex = messages.findIndex(msg => msg.id === messageId);
      
      if (messageIndex !== -1) {
        const message = messages[messageIndex];
        
        // Check ownership or admin privileges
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

  /**
   * Create new room
   */
  async createRoom(data: CreateRoomDto, ownerId: string): Promise<IRoom> {
    const room: IRoom = {
      id: uuidv4(),
      name: data.name,
      type: data.type,
      description: data.description,
      ownerId,
      members: [ownerId], // Owner is automatically a member
      maxMembers: data.maxMembers,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.rooms.set(room.id, room);
    this.messages.set(room.id, []);

    return room;
  }

  /**
   * Get rooms for user
   */
  async getRooms(userId: string): Promise<IRoom[]> {
    return Array.from(this.rooms.values())
      .filter(room => 
        room.type === RoomType.PUBLIC || 
        room.members.includes(userId)
      )
      .sort((a, b) => b.lastActivity?.getTime() || 0 - (a.lastActivity?.getTime() || 0));
  }

  /**
   * Join room
   */
  async joinRoom(roomId: string, userId: string): Promise<IRoom> {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    if (room.members.includes(userId)) {
      return room; // Already a member
    }

    // Check room capacity
    if (room.maxMembers && room.members.length >= room.maxMembers) {
      throw new Error('Room is full');
    }

    // Add user to room
    room.members.push(userId);
    room.updatedAt = new Date();
    this.rooms.set(roomId, room);

    return room;
  }

  /**
   * Leave room
   */
  async leaveRoom(roomId: string, userId: string): Promise<IRoom> {
    const room = this.rooms.get(roomId);
    if (!room) {
      throw new Error('Room not found');
    }

    // Remove user from room members
    room.members = room.members.filter(memberId => memberId !== userId);
    room.updatedAt = new Date();
    this.rooms.set(roomId, room);

    return room;
  }

  /**
   * Get online users
   */
  async getOnlineUsers(roomId?: string): Promise<IConnectedUser[]> {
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

  /**
   * Get user rooms
   */
  async getUserRooms(userId: string): Promise<IRoom[]> {
    return this.getRooms(userId);
  }

  /**
   * User connection management
   */
  async connectUser(socketId: string, userId: string, username: string): Promise<IConnectedUser> {
    const connectedUser: IConnectedUser = {
      id: uuidv4(),
      socketId,
      userId,
      username,
      rooms: [],
      lastSeen: new Date(),
      isOnline: true,
    };

    this.connectedUsers.set(socketId, connectedUser);

    // Track user sockets
    if (!this.userSockets.has(userId)) {
      this.userSockets.set(userId, []);
    }
    this.userSockets.get(userId)?.push(socketId);

    return connectedUser;
  }

  /**
   * User disconnection management
   */
  async disconnectUser(socketId: string): Promise<void> {
    const user = this.connectedUsers.get(socketId);
    if (user) {
      // Update last seen
      user.isOnline = false;
      user.lastSeen = new Date();

      // Remove from connected users
      this.connectedUsers.delete(socketId);

      // Update user sockets tracking
      const userSockets = this.userSockets.get(user.userId);
      if (userSockets) {
        const index = userSockets.indexOf(socketId);
        if (index > -1) {
          userSockets.splice(index, 1);
        }
        
        // If no more sockets, remove user entry
        if (userSockets.length === 0) {
          this.userSockets.delete(user.userId);
        }
      }
    }
  }

  /**
   * Add user to room tracking
   */
  async addUserToRoom(socketId: string, roomId: string): Promise<void> {
    const user = this.connectedUsers.get(socketId);
    if (user && !user.rooms.includes(roomId)) {
      user.rooms.push(roomId);
      this.connectedUsers.set(socketId, user);
    }
  }

  /**
   * Remove user from room tracking
   */
  async removeUserFromRoom(socketId: string, roomId: string): Promise<void> {
    const user = this.connectedUsers.get(socketId);
    if (user) {
      user.rooms = user.rooms.filter(id => id !== roomId);
      this.connectedUsers.set(socketId, user);
    }
  }

  /**
   * Get chat statistics
   */
  async getStatistics(): Promise<IChatStatistics> {
    const totalMessages = Array.from(this.messages.values())
      .reduce((sum, messages) => sum + messages.length, 0);
    
    const totalRooms = this.rooms.size;
    const totalConnectedUsers = this.connectedUsers.size;
    const onlineUsers = Array.from(this.connectedUsers.values())
      .filter(user => user.isOnline).length;

    // Count messages by type
    const messagesByType = Array.from(this.messages.values())
      .flat()
      .reduce((acc, message) => {
        acc[message.type] = (acc[message.type] || 0) + 1;
        return acc;
      }, {} as Record<MessageType, number>);

    // Count rooms by type
    const roomsByType = Array.from(this.rooms.values())
      .reduce((acc, room) => {
        acc[room.type] = (acc[room.type] || 0) + 1;
        return acc;
      }, {} as Record<RoomType, number>);

    // Recent messages (last 10)
    const recentMessages = Array.from(this.messages.values())
      .flat()
      .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
      .slice(0, 10);

    // Active rooms (with recent activity)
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
}
