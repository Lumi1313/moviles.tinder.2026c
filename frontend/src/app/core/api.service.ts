// frontend/src/app/core/api.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { Candidate, Message } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  discover(): Promise<Candidate[]> {
    return firstValueFrom(this.http.get<Candidate[]>(`${environment.apiUrl}/users/discover`));
  }

  requests(): Promise<Candidate[]> {
    return firstValueFrom(this.http.get<Candidate[]>(`${environment.apiUrl}/users/requests`));
  }

  swipe(toId: string, action: 'like' | 'pass'): Promise<{ matched: boolean }> {
    return firstValueFrom(this.http.post<{ matched: boolean }>(`${environment.apiUrl}/friends/swipe`, { toId, action }));
  }

  respond(fromId: string, accept: boolean): Promise<{ matched: boolean }> {
    return firstValueFrom(this.http.post<{ matched: boolean }>(`${environment.apiUrl}/friends/respond`, { fromId, accept }));
  }

  matches(): Promise<Candidate[]> {
    return firstValueFrom(this.http.get<Candidate[]>(`${environment.apiUrl}/friends/matches`));
  }

  messages(otherId: string): Promise<Message[]> {
    return firstValueFrom(this.http.get<Message[]>(`${environment.apiUrl}/messages/${otherId}`));
  }

  sendMessage(otherId: string, body: string, file?: File): Promise<Message> {
    const form = new FormData();
    if (body) form.append('body', body);
    if (file) form.append('image', file);
    return firstValueFrom(this.http.post<Message>(`${environment.apiUrl}/messages/${otherId}`, form));
  }
}