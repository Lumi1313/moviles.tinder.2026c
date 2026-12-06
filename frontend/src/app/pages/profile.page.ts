// frontend/src/app/pages/profile.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonTextarea, IonButton,
} from '@ionic/angular/standalone';
import { AuthService } from '../core/auth.service';
import { environment } from '../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonTextarea, IonButton,
  ],
  template: `
    <ion-header><ion-toolbar><ion-title>Profile</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <div style="text-align:center">
        <img *ngIf="auth.user()?.avatar" [src]="img(auth.user()!.avatar!)"
             style="width:120px;height:120px;border-radius:50%;object-fit:cover" />
        <div *ngIf="!auth.user()?.avatar"
             style="width:120px;height:120px;border-radius:50%;background:#ccc;margin:auto"></div>
      </div>
      <ion-item><ion-input label="Name" [(ngModel)]="name"></ion-input></ion-item>
      <ion-item><ion-textarea label="Bio" [(ngModel)]="bio" autoGrow="true"></ion-textarea></ion-item>
      <input type="file" accept="image/*" (change)="onFile($event)" class="ion-margin-top" />
      <ion-button expand="block" class="ion-margin-top" (click)="save()" [disabled]="saving">Save</ion-button>
      <ion-button expand="block" color="danger" (click)="remove()">Delete account</ion-button>
      <ion-button expand="block" fill="outline" (click)="logout()">Log out</ion-button>
      <p *ngIf="message" style="color: var(--ion-color-success)">{{ message }}</p>
      <p *ngIf="error" style="color: var(--ion-color-danger)">{{ error }}</p>
    </ion-content>
  `,
})
export class ProfilePage {
  name = '';
  bio = '';
  file?: File;
  saving = false;
  message = '';
  error = '';

  constructor(public auth: AuthService, private router: Router) {
    const u = auth.user();
    if (u) { this.name = u.name; this.bio = u.bio; }
  }

  img(path: string): string {
    return path.startsWith('http') ? path : `${environment.uploadsUrl}${path}`;
  }

  onFile(e: Event): void {
    this.file = (e.target as HTMLInputElement).files?.[0];
  }

  async save(): Promise<void> {
    this.saving = true;
    this.error = '';
    this.message = '';
    try {
      const f = new FormData();
      f.append('name', this.name);
      f.append('bio', this.bio);
      if (this.file) f.append('avatar', this.file);
      await this.auth.updateMe(f);
      this.message = 'Saved';
    } catch (e: any) {
      this.error = e?.error?.error || 'Save failed';
    } finally {
      this.saving = false;
    }
  }

  async remove(): Promise<void> {
    if (!confirm('Delete account permanently?')) return;
    try {
      await this.auth.deleteMe();
      this.router.navigateByUrl('/login');
    } catch {
      this.error = 'Delete failed';
    }
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
} 