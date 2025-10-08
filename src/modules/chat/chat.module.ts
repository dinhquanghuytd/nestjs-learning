import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';

/**
 * Chat Module - Real-time Communication Feature
 * 
 * NestJS WebSocket Module Concepts:
 * - WebSocket Gateway registration
 * - Service providers for business logic
 * - Module encapsulation for chat features
 * - Socket.IO integration
 */
@Module({
  providers: [
    ChatGateway, // WebSocket gateway for real-time communication
    ChatService, // Business logic for chat functionality
  ],
  exports: [ChatService], // Export service for use in other modules
})
export class ChatModule {
  constructor() {
    console.log('💬 ChatModule initialized');
  }
}
