import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';

interface AuthSocket extends Socket {
  user: { id: string; email: string };
}

@WebSocketGateway({
  cors: { origin: 'http://localhost:3000', credentials: true },
})
export class VideoCallGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private onlineUsers = new Map<string, string>(); // userId -> socketId

  constructor(private readonly jwtService: JwtService) {}

  handleConnection(client: AuthSocket) {
    const token =
      client.handshake.auth?.token ||
      client.handshake.headers?.authorization?.replace('Bearer ', '');

    if (!token) {
      client.disconnect();
      return;
    }

    try {
      const payload = this.jwtService.verify(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'dev-access-secret',
      });
      client.user = { id: payload.sub, email: payload.email };
      client.join(payload.sub); // join own room
      this.onlineUsers.set(payload.sub, client.id);
      this.broadcastOnlineUsers();
    } catch {
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthSocket) {
    if (client.user) {
      this.onlineUsers.delete(client.user.id);
      this.broadcastOnlineUsers();
    }
  }

  private broadcastOnlineUsers() {
    const users = Array.from(this.onlineUsers.keys());
    this.server.emit('users:online', users);
  }

  @SubscribeMessage('call:initiate')
  handleCallInitiate(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { calleeId: string; callerName: string },
  ) {
    this.server.to(data.calleeId).emit('call:incoming', {
      callerId: client.user.id,
      callerName: data.callerName,
    });
  }

  @SubscribeMessage('call:accept')
  handleCallAccept(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { callerId: string },
  ) {
    this.server.to(data.callerId).emit('call:accepted', {
      calleeId: client.user.id,
    });
  }

  @SubscribeMessage('call:reject')
  handleCallReject(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { callerId: string },
  ) {
    this.server.to(data.callerId).emit('call:rejected', {
      calleeId: client.user.id,
    });
  }

  @SubscribeMessage('call:end')
  handleCallEnd(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { remoteUserId: string },
  ) {
    this.server.to(data.remoteUserId).emit('call:ended', {
      userId: client.user.id,
    });
  }

  @SubscribeMessage('webrtc:offer')
  handleOffer(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { targetId: string; sdp: RTCSessionDescriptionInit },
  ) {
    this.server.to(data.targetId).emit('webrtc:offer', {
      senderId: client.user.id,
      sdp: data.sdp,
    });
  }

  @SubscribeMessage('webrtc:answer')
  handleAnswer(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { targetId: string; sdp: RTCSessionDescriptionInit },
  ) {
    this.server.to(data.targetId).emit('webrtc:answer', {
      senderId: client.user.id,
      sdp: data.sdp,
    });
  }

  @SubscribeMessage('webrtc:ice-candidate')
  handleIceCandidate(
    @ConnectedSocket() client: AuthSocket,
    @MessageBody() data: { targetId: string; candidate: RTCIceCandidateInit },
  ) {
    this.server.to(data.targetId).emit('webrtc:ice-candidate', {
      senderId: client.user.id,
      candidate: data.candidate,
    });
  }
}
