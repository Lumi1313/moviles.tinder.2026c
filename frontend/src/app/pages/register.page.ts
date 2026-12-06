// frontend/src/app/pages/register.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonTextarea, IonButton, IonSpinner,
} from '@ionic/angular/standalone';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonTextarea, IonButton, IonSpinner,
  ],
  template: `
    <ion-header><ion-toolbar><ion-title>Register</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-item><ion-input label="Name" [(ngModel)]="name"></ion-input></ion-item>
      <ion-item><ion-input label="Email" type="email" [(ngModel)]="email"></ion-input></ion-item>
      <ion-item><ion-input label="Password" type="password" [(ngModel)]="password"></ion-input></ion-item>
      <ion-item><ion-textarea label="Bio" [(ngModel)]="bio" autoGrow="true"></ion-textarea></ion-item>
      <input type="file" accept="image/*" (change)="onFile($event)" class="ion-margin-top" />
      <ion-button expand="block" class="ion-margin-top" (click)="submit()" [disabled]="loading">
        <ion-spinner *ngIf="loading" name="dots"></ion-spinner>
        <span *ngIf="!loading">Create account</span>
      </ion-button>
      <p *ngIf="error" style="color: var(--ion-color-danger)">{{ error }}</p>
      <ion-button fill="clear" expand="block" routerLink="/login">Back to login</ion-button>
    </ion-content>
  `,
})
export class RegisterPage {
  name = '';
  email = '';
  password = '';
  bio = '';
  file?: File;
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  onFile(e: Event): void {
    this.file = (e.target as HTMLInputElement).files?.[0];
  }

  async submit(): Promise<void> {
    this.error = '';
    this.loading = true;
    try {
      const f = new FormData();
      f.append('name', this.name);
      f.append('email', this.email);
      f.append('password', this.password);
      f.append('bio', this.bio);
      if (this.file) f.append('avatar', this.file);
      await this.auth.register(f);
      this.router.navigateByUrl('/tabs/discover');
    } catch (e: any) {
      this.error = JSON.stringify(e?.error?.error || e?.message || e);
    } finally {
      this.loading = false;
    }
  }
}