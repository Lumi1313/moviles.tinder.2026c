// frontend/src/app/pages/matches.page.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
  IonList, IonItem, IonLabel, IonAvatar, IonButton,
} from '@ionic/angular/standalone';
import { ApiService } from '../core/api.service';
import { Candidate } from '../core/models';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-matches',
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner,
    IonList, IonItem, IonLabel, IonAvatar, IonButton,
  ],
  template: `
    <ion-header><ion-toolbar><ion-title>Chats</ion-title></ion-toolbar></ion-header>
    <ion-content>
      <div *ngIf="loading" style="text-align:center" class="ion-padding"><ion-spinner name="crescent"></ion-spinner></div>
      <p *ngIf="error" style="color: var(--ion-color-danger)" class="ion-padding">{{ error }}</p>
      <ion-list>
        <ion-item *ngFor="let m of matches" button (click)="open(m)">
          <ion-avatar slot="start">
            <img *ngIf="m.avatar" [src]="img(m.avatar)" />
          </ion-avatar>
          <ion-label>
            <h2>{{ m.name }}</h2>
            <p>{{ m.bio }}</p>
          </ion-label>
        </ion-item>
      </ion-list>
      <p *ngIf="!loading && matches.length === 0" class="ion-padding">No matches yet</p>
      <ion-button expand="block" class="ion-margin" (click)="load()">Refresh</ion-button>
    </ion-content>
  `,
})
export class MatchesPage implements OnInit {
  matches: Candidate[] = [];
  loading = true;
  error = '';

  constructor(private api: ApiService, private router: Router) {}

  async ngOnInit(): Promise<void> { await this.load(); }

  img(path: string): string {
    return path.startsWith('http') ? path : `${environment.uploadsUrl}${path}`;
  }

  async load(): Promise<void> {
    this.loading = true;
    this.error = '';
    try { this.matches = await this.api.matches(); }
    catch { this.error = 'Failed to load matches'; }
    finally { this.loading = false; }
  }

  open(m: Candidate): void {
    this.router.navigateByUrl(`/tabs/chat/${m.id}?name=${encodeURIComponent(m.name)}`);
  }
}