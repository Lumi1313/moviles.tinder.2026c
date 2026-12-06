// frontend/src/app/core/auth.service.ts
import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthResponse, User } from './models';

const TOKEN_KEY = 'fa_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<User | null>(null);
  readonly user = this._user.asReadonly();
  readonly isAuthed = computed(() => this._user() !== null);

  constructor(private http: HttpClient) {}

  get token(): string | null { return localStorage.getItem(TOKEN_KEY); }

  async login(email: string, password: string): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/auth/login`, { email, password })
    );
    this.setSession(res);
  }

  async register(form: FormData): Promise<void> {
    const res = await firstValueFrom(
      this.http.post<AuthResponse>(`${environment.apiUrl}/auth/register`, form)
    );
    this.setSession(res);
  }

  async loadMe(): Promise<void> {
    if (!this.token) { this._user.set(null); return; }
    try {
      const user = await firstValueFrom(this.http.get<User>(`${environment.apiUrl}/auth/me`));
      this._user.set(user);
    } catch {
      this.logout();
    }
  }

  async updateMe(form: FormData): Promise<void> {
    const user = await firstValueFrom(this.http.patch<User>(`${environment.apiUrl}/auth/me`, form));
    this._user.set(user);
  }

  async deleteMe(): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`${environment.apiUrl}/auth/me`));
    this.logout();
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
  }

  private setSession(res: AuthResponse): void {
    localStorage.setItem(TOKEN_KEY, res.token);
    this._user.set(res.user);
  }
}