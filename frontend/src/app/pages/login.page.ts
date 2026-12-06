// frontend/src/app/pages/login.page.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonInput, IonButton, IonSpinner,
} from '@ionic/angular/standalone';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonInput, IonButton, IonSpinner,
  ],
  template: `
    <ion-header><ion-toolbar><ion-title>Login</ion-title></ion-toolbar></ion-header>
    <ion-content class="ion-padding">
      <ion-item><ion-input label="Email" type="email" [(ngModel)]="email"></ion-input></ion-item>
      <ion-item><ion-input label="Password" type="password" [(ngModel)]="password"></ion-input></ion-item>
      <ion-button expand="block" class="ion-margin-top" (click)="submit()" [disabled]="loading">
        <ion-spinner *ngIf="loading" name="dots"></ion-spinner>
        <span *ngIf="!loading">Login</span>
      </ion-button>
      <p *ngIf="error" style="color: var(--ion-color-danger)">{{ error }}</p>
      <ion-button fill="clear" expand="block" routerLink="/register">Create account</ion-button>
    </ion-content>
  `,
})
export class LoginPage {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {}

  async submit(): Promise<void> {
    this.error = '';
    this.loading = true;
    try {
      await this.auth.login(this.email, this.password);
      this.router.navigateByUrl('/tabs/discover');
    } catch (e: any) {
      this.error = JSON.stringify(e?.error?.error || e?.message || e);
    } finally {
      this.loading = false;
    }
  }
}