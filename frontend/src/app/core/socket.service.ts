// frontend/src/app/core/socket.service.ts
import { Injectable, signal } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';
import { AuthService } from './auth.service';
import { Message } from './models';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket: Socket | null = null;
  readonly incoming = signal<Message | null>(null);

  constructor(private auth: AuthService) {}

  connect(): void {
    if (this.socket || !this.auth.token) return;
    this.socket = io(environment.wsUrl, { auth: { token: this.auth.token } });
    this.socket.on('message:new', (m: Message) => this.incoming.set(m));
  }

  disconnect(): void {
    this.socket?.disconnect();
    this.socket = null;
  }
}