// frontend/src/app/core/models.ts
export interface User {
  id: string;
  email: string;
  name: string;
  bio: string;
  avatar?: string | null;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Candidate {
  id: string;
  name: string;
  bio: string;
  avatar?: string | null;
}

export interface Message {
  id: string;
  body: string;
  imagePath?: string | null;
  createdAt: string;
  fromId: string;
  toId: string;
}