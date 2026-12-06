// frontend/src/app/pages/chat.page.ts
import { Component, OnDestroy, OnInit, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonButtons, IonBackButton, IonFooter, IonItem, IonInput, IonButton,
} from '@ionic/angular/standalone';
import { ApiService } from '../core/api.service';
import { AuthService } from '../core/auth.service';
import { SocketService } from '../core/socket.service';
import { Message } from '../core/models';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonButtons, IonBackButton, IonFooter, IonItem, IonInput, IonButton,
  ],
  template: `
    <ion-header><ion-toolbar>
      <ion-buttons slot="start"><ion-back-button defaultHref="/tabs/matches"></ion-back-button></ion-buttons>
      <ion-title>{{ otherName }}</ion-title>
    </ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <div *ngFor="let m of messages" style="margin: 6px 0;">
        <div [style.background]="isMine(m) ? '#d1e7ff' : '#eee'"
             style="display:inline-block;padding:6px 10px;border-radius:8px;max-width:75%">
          <div *ngIf="m.body">{{ m.body }}</div>
          <img *ngIf="m.imagePath" [src]="img(m.imagePath)" style="max-width:200px;border-radius:6px;margin-top:4px" />
        </div>
      </div>
    </ion-content>
    <ion-footer>
      <ion-toolbar>
        <ion-item lines="none">
          <input type="file" accept="image/*" (change)="onFile($event)" />
          <ion-input [(ngModel)]="text" placeholder="Message..."></ion-input>
          <ion-button (click)="send()" [disabled]="sending">Send</ion-button>
        </ion-item>
        <p *ngIf="error" style="color: var(--ion-color-danger); padding: 0 16px">{{ error }}</p>
      </ion-toolbar>
    </ion-footer>
  `,
})
export class ChatPage implements OnInit, OnDestroy {
  otherId = '';
  otherName = '';
  messages: Message[] = [];
  text = '';
  file?: File;
  sending = false;
  error = '';

  constructor(
    private route: ActivatedRoute,
    public auth: AuthService,
    private api: ApiService,
    private socket: SocketService,
  ) {
    effect(() => {
      const m = this.socket.incoming();
      if (m && (m.fromId === this.otherId || m.toId === this.otherId)) {
        if (!this.messages.find((x) => x.id === m.id)) this.messages = [...this.messages, m];
      }
    });
  }

  async ngOnInit(): Promise<void> {
    this.otherId = this.route.snapshot.paramMap.get('id') || '';
    this.otherName = this.route.snapshot.queryParamMap.get('name') || 'Chat';
    this.socket.connect();
    try { this.messages = await this.api.messages(this.otherId); }
    catch { this.error = 'Failed to load messages'; }
  }

  ngOnDestroy(): void { this.socket.disconnect(); }

  img(path: string): string {
    return path.startsWith('http') ? path : `${environment.uploadsUrl}${path}`;
  }

  isMine(m: Message): boolean { return m.fromId === this.auth.user()?.id; }

  onFile(e: Event): void {
    this.file = (e.target as HTMLInputElement).files?.[0];
  }

  async send(): Promise<void> {
    if (!this.text && !this.file) return;
    this.sending = true;
    this.error = '';
    try {
      const msg = await this.api.sendMessage(this.otherId, this.text, this.file);
      if (!this.messages.find((m) => m.id === msg.id)) this.messages = [...this.messages, msg];
      this.text = '';
      this.file = undefined;
    } catch (e: any) {
      this.error = e?.error?.error || 'Send failed';
    } finally {
      this.sending = false;
    }
  }
}