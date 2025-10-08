# Socket.IO Testing Guide

## 🎯 Hướng Dẫn Test Socket.IO cho NestJS Project

### 1. Khởi Động Server
```bash
npm run start:dev
```

### 2. Mở File HTML Test
- Mở file `chat-test.html` trong trình duyệt
- Hoặc truy cập: `file:///[path-to-project]/chat-test.html`

### 3. Test Cases

#### 🔌 A. Connection Testing
1. **Auto Connect**: Trang sẽ tự động kết nối khi load
2. **Status Check**: Quan sát status indicator (red → green)
3. **User Info**: Hiển thị userId và username được generate

#### 💬 B. Chat Functionality Testing

##### Test 1: Gửi tin nhắn cơ bản
```
Bước 1: Nhập tin nhắn vào input field
Bước 2: Nhấn Enter hoặc click Send
Bước 3: Tin nhắn xuất hiện bên phải (màu xanh)
```

##### Test 2: Multi-tab Testing (Simulation)
```
Bước 1: Mở 2 tab với cùng file chat-test.html
Bước 2: Gửi tin nhắn từ tab 1
Bước 3: Tin nhắn xuất hiện ở tab 2 (màu xám, bên trái)
```

##### Test 3: Room Switching
```
Bước 1: Click vào room khác (Tech, Random)
Bước 2: Gửi tin nhắn
Bước 3: Switch về General room
Bước 4: Tin nhắn không hiển thị (khác room)
```

##### Test 4: Typing Indicator
```
Bước 1: Mở 2 tab
Bước 2: Ở tab 1, bắt đầu gõ (không gửi)
Bước 3: Ở tab 2, thấy "User is typing..."
Bước 4: Dừng gõ 1 giây → typing indicator biến mất
```

#### 🏠 C. Room Management Testing

##### Test Rooms Available:
- **General**: Room mặc định
- **Tech**: Room thảo luận technical
- **Random**: Room random chat

##### Test Scenarios:
```javascript
// Join room
socket.emit('room:join', { roomId: 'tech' });

// Leave room  
socket.emit('room:leave', { roomId: 'general' });

// Send message to specific room
socket.emit('message:send', {
    content: 'Hello Tech Room!',
    roomId: 'tech',
    type: 'text'
});
```

### 4. WebSocket Events Reference

#### 📤 Client → Server Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:send` | `{ content: string, roomId: string, type: 'text' }` | Gửi tin nhắn |
| `room:join` | `{ roomId: string }` | Tham gia room |
| `room:leave` | `{ roomId: string }` | Rời room |
| `typing:start` | `{ roomId: string }` | Bắt đầu typing |
| `typing:stop` | `{ roomId: string }` | Dừng typing |

#### 📥 Server → Client Events

| Event | Payload | Description |
|-------|---------|-------------|
| `message:new` | `{ content: string, senderId: string, timestamp: Date, roomId: string }` | Tin nhắn mới |
| `user:joined` | `{ user: { userId: string, username: string }, roomId: string }` | User join room |
| `user:left` | `{ userId: string, roomId: string }` | User leave room |
| `typing:user` | `{ userId: string, username: string, roomId: string }` | User đang typing |
| `typing:stopped` | `{ userId: string, roomId: string }` | User dừng typing |

### 5. Programmatic Testing với JavaScript

#### Test với Browser Console:
```javascript
// Connect to socket
const socket = io('http://localhost:3000/chat', {
  query: { userId: 'test-user', username: 'TestUser' }
});

// Listen for connection
socket.on('connect', () => {
  console.log('✅ Connected:', socket.id);
});

// Join a room
socket.emit('room:join', { roomId: 'general' });

// Send a message
socket.emit('message:send', {
  content: 'Hello from console!',
  roomId: 'general', 
  type: 'text'
});

// Listen for messages
socket.on('message:new', (message) => {
  console.log('📨 New message:', message);
});

// Test typing
socket.emit('typing:start', { roomId: 'general' });
setTimeout(() => {
  socket.emit('typing:stop', { roomId: 'general' });
}, 2000);
```

### 6. Node.js Test Client

```javascript
// test-client.js
const io = require('socket.io-client');

const socket = io('http://localhost:3000/chat', {
  query: {
    userId: 'node-client-' + Date.now(),
    username: 'NodeTestClient'
  }
});

socket.on('connect', () => {
  console.log('🟢 Connected to server');
  
  // Join room
  socket.emit('room:join', { roomId: 'general' });
  
  // Send test message
  socket.emit('message:send', {
    content: 'Hello from Node.js client!',
    roomId: 'general',
    type: 'text'
  });
});

socket.on('message:new', (message) => {
  console.log(`📨 [${message.roomId}] ${message.senderId}: ${message.content}`);
});

socket.on('user:joined', (data) => {
  console.log(`👋 ${data.user.username} joined ${data.roomId}`);
});

// Run: node test-client.js
```

### 7. Testing Checklist

#### ✅ Basic Functionality
- [ ] Connection established
- [ ] Message sending works
- [ ] Message receiving works
- [ ] User info displays correctly
- [ ] Timestamps show properly

#### ✅ Room Management
- [ ] Can join different rooms
- [ ] Messages isolated by room
- [ ] Room switching works
- [ ] User join/leave notifications

#### ✅ Real-time Features
- [ ] Typing indicators work
- [ ] Multi-client sync
- [ ] Message order preserved
- [ ] Connection status updates

#### ✅ Error Handling
- [ ] Graceful disconnect handling
- [ ] Reconnection attempts
- [ ] Invalid message handling
- [ ] Server restart tolerance

### 8. Debug & Troubleshooting

#### Common Issues:
1. **CORS Error**: Check server CORS configuration
2. **Connection Failed**: Verify server is running on port 3000
3. **Messages Not Appearing**: Check room consistency
4. **Typing Not Working**: Verify event names match server

#### Debug Tools:
```javascript
// Enable Socket.IO debug logs
localStorage.debug = 'socket.io-client:socket'

// Check connection state
console.log('Connected:', socket.connected);
console.log('Socket ID:', socket.id);

// Monitor all events
socket.onAny((event, ...args) => {
  console.log('Event:', event, args);
});
```

### 9. Performance Testing

#### Load Testing với Multiple Connections:
```javascript
// Create 10 concurrent connections
for (let i = 0; i < 10; i++) {
  const client = io('http://localhost:3000/chat', {
    query: { userId: `user-${i}`, username: `User${i}` }
  });
  
  client.on('connect', () => {
    client.emit('room:join', { roomId: 'general' });
    
    // Send message every 2 seconds
    setInterval(() => {
      client.emit('message:send', {
        content: `Message from User${i}`,
        roomId: 'general',
        type: 'text'
      });
    }, 2000 + Math.random() * 1000);
  });
}
```

### 10. Integration với Jest Testing

```javascript
// __tests__/chat.gateway.spec.ts
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { Socket, io as ioc } from 'socket.io-client';
import { ChatModule } from '../src/modules/chat/chat.module';

describe('ChatGateway', () => {
  let app: INestApplication;
  let clientSocket: Socket;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [ChatModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(3001);
  });

  beforeEach((done) => {
    clientSocket = ioc('http://localhost:3001/chat');
    clientSocket.on('connect', done);
  });

  afterEach(() => {
    clientSocket.close();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should send message', (done) => {
    clientSocket.emit('message:send', {
      content: 'Test message',
      roomId: 'general',
      type: 'text'
    });

    clientSocket.on('message:new', (message) => {
      expect(message.content).toBe('Test message');
      done();
    });
  });
});
```

---

## 🎉 Happy Testing!

Socket.IO implementation đã sẵn sàng để test với đầy đủ tính năng real-time chat, room management, và typing indicators.
