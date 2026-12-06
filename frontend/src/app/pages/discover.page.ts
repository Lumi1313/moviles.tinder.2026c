// frontend/src/app/pages/discover.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
  IonButton, IonList, IonItem, IonLabel, IonAvatar,
} from '@ionic/angular/standalone';
import { ApiService } from '../core/api.service';
import { Candidate } from '../core/models';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-discover',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
    IonButton, IonList, IonItem, IonLabel, IonAvatar,
  ],
  template: `
    <ion-header><ion-toolbar><ion-title>Discover</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">

      <div *ngIf="requests.length > 0">
        <h3>Requests</h3>
        <ion-list>
          <ion-item *ngFor="let r of requests">
            <ion-avatar slot="start">
              <img *ngIf="r.avatar" [src]="img(r.avatar)" />
            </ion-avatar>
            <ion-label>
              <h2>{{ r.name }}</h2>
              <p>{{ r.bio }}</p>
            </ion-label>
            <ion-button size="small" color="success" (click)="respond(r, true)">Accept</ion-button>
            <ion-button size="small" color="danger" (click)="respond(r, false)">Reject</ion-button>
          </ion-item>
        </ion-list>
      </div>

      <h3>Discover</h3>
      <div *ngIf="loading" style="text-align:center"><ion-spinner name="crescent"></ion-spinner></div>
      <div *ngIf="!loading && current" style="text-align:center">
        <img *ngIf="current.avatar" [src]="img(current.avatar)" class="card-img" />
        <div *ngIf="!current.avatar" class="card-img placeholder"></div>
        <h2>{{ current.name }}</h2>
        <p>{{ current.bio }}</p>
        <ion-button color="danger" expand="block" (click)="swipe('pass')">Pass</ion-button>
        <ion-button expand="block" (click)="swipe('like')">Like</ion-button>
      </div>
      <div *ngIf="!loading && !current" style="text-align:center">
        <h3>No more candidates</h3>
        <ion-button (click)="reload()">Refresh</ion-button>
      </div>

      <p *ngIf="matchMsg" style="color: var(--ion-color-success); text-align:center">{{ matchMsg }}</p>
      <p *ngIf="error" style="color: var(--ion-color-danger)">{{ error }}</p>
    </ion-content>
  `,
  styles: [`
    .card-img { width: 180px; height: 180px; border-radius: 50%; object-fit: cover; margin: 16px auto; display: block; }
    .placeholder { background: #ccc; }
  `],
})
export class DiscoverPage implements OnInit {
  queue: Candidate[] = [];
  current: Candidate | null = null;
  requests: Candidate[] = [];
  loading = true;
  error = '';
  matchMsg = '';

  constructor(private api: ApiService) {}

  async ngOnInit(): Promise<void> { await this.reload(); }

  img(path: string): string {
    return path.startsWith('http') ? path : `${environment.uploadsUrl}${path}`;
  }

  async reload(): Promise<void> {
    this.loading = true;
    this.error = '';
    try {
      const [queue, requests] = await Promise.all([this.api.discover(), this.api.requests()]);
      this.queue = queue;
      this.requests = requests;
      this.current = this.queue[0] || null;
    } catch {
      this.error = 'Failed to load';
    } finally {
      this.loading = false;
    }
  }

  async swipe(action: 'like' | 'pass'): Promise<void> {
    if (!this.current) return;
    const target = this.current;
    try {
      const res = await this.api.swipe(target.id, action);
      if (res.matched) this.matchMsg = `You matched with ${target.name}!`;
      this.queue.shift();
      this.current = this.queue[0] || null;
    } catch (e: any) {
      this.error = e?.error?.error || 'Swipe failed';
    }
  }

  async respond(r: Candidate, accept: boolean): Promise<void> {
    try {
      const res = await this.api.respond(r.id, accept);
      if (res.matched) this.matchMsg = `You matched with ${r.name}!`;
      this.requests = this.requests.filter((x) => x.id !== r.id);
    } catch (e: any) {
      this.error = e?.error?.error || 'Respond failed';
    }
  }
}