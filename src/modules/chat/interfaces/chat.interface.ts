/**
 * Chat Interfaces & Types for Socket.IO
 * 
 * TypeScript Advanced Concepts:
 * - Interface inheritance
 * - Generic constraints
 * - Union types for events
 * - Mapped types
 * - Conditional types
 * - Template literal types
 */

// Message Types
export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  FILE = 'file',
  SYSTEM = 'system',
}

// Room Types
export enum RoomType {
  PUBLIC = 'public',
  PRIVATE = 'private',
  GROUP = 'group',
}

// Base Message Interface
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
  replyTo?: string; // Message ID being replied to
  metadata?: Record<string, any>; // For files, images, etc.
}

// Room Interface
export interface IRoom {
  id: string;
  name: string;
  type: RoomType;
  description?: string;
  ownerId: string;
  members: string[]; // User IDs
  maxMembers?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  lastActivity?: Date;
}

// User Connection Interface
export interface IConnectedUser {
  id: string;
  socketId: string;
  userId: string;
  username: string;
  rooms: string[]; // Room IDs user is in
  lastSeen: Date;
  isOnline: boolean;
}

// Socket Events - Using Template Literal Types
export type ServerEvents = {
  'user:join': (data: { roomId: string; userId: string }) => void;
  'user:leave': (data: { roomId: string; userId: string }) => void;
  'message:send': (data: CreateMessageDto) => void;
  'message:edit': (data: { messageId: string; content: string }) => void;
  'message:delete': (data: { messageId: string }) => void;
  'room:create': (data: CreateRoomDto) => void;
  'room:join': (data: { roomId: string }) => void;
  'room:leave': (data: { roomId: string }) => void;
  'typing:start': (data: { roomId: string }) => void;
  'typing:stop': (data: { roomId: string }) => void;
};

export type ClientEvents = {
  'message:new': (message: IMessage) => void;
  'message:updated': (message: IMessage) => void;
  'message:deleted': (data: { messageId: string; roomId: string }) => void;
  'user:joined': (data: { user: IConnectedUser; roomId: string }) => void;
  'user:left': (data: { userId: string; roomId: string }) => void;
  'users:online': (users: IConnectedUser[]) => void;
  'room:created': (room: IRoom) => void;
  'room:updated': (room: IRoom) => void;
  'typing:user': (data: { userId: string; username: string; roomId: string }) => void;
  'typing:stopped': (data: { userId: string; roomId: string }) => void;
  'error': (error: { message: string; code?: string }) => void;
};

// Socket Data Interface
export interface ISocketData {
  userId: string;
  username: string;
}

// DTOs for Socket Events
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
  password?: string; // For private rooms
}

// Response Types for Socket Events
export interface SocketResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

// Chat Statistics Interface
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

// Generic Event Handler Type
export type EventHandler<T = any> = (data: T) => Promise<void> | void;

// Socket Event Map for type safety
export type SocketEventMap = {
  [K in keyof ServerEvents]: EventHandler<Parameters<ServerEvents[K]>[0]>;
};

// Utility Types for Chat Operations
export type MessageCreateData = Omit<IMessage, 'id' | 'timestamp' | 'edited' | 'editedAt'>;
export type MessageUpdateData = Partial<Pick<IMessage, 'content' | 'metadata'>>;
export type RoomCreateData = Omit<IRoom, 'id' | 'createdAt' | 'updatedAt' | 'lastActivity'>;
export type RoomUpdateData = Partial<Pick<IRoom, 'name' | 'description' | 'maxMembers'>>;

// Type Guards
export function isValidMessageType(type: string): type is MessageType {
  return Object.values(MessageType).includes(type as MessageType);
}

export function isValidRoomType(type: string): type is RoomType {
  return Object.values(RoomType).includes(type as RoomType);
}

// Event Validation Interfaces
export interface IEventValidator<T> {
  validate(data: T): { isValid: boolean; errors?: string[] };
}

// Chat Service Interface
export interface IChatService {
  // Message operations
  createMessage(data: CreateMessageDto, senderId: string): Promise<IMessage>;
  getMessages(roomId: string, page?: number, limit?: number): Promise<IMessage[]>;
  editMessage(messageId: string, content: string, userId: string): Promise<IMessage>;
  deleteMessage(messageId: string, userId: string): Promise<boolean>;

  // Room operations
  createRoom(data: CreateRoomDto, ownerId: string): Promise<IRoom>;
  getRooms(userId: string): Promise<IRoom[]>;
  joinRoom(roomId: string, userId: string): Promise<IRoom>;
  leaveRoom(roomId: string, userId: string): Promise<IRoom>;
  
  // User operations
  getOnlineUsers(roomId?: string): Promise<IConnectedUser[]>;
  getUserRooms(userId: string): Promise<IRoom[]>;
}
