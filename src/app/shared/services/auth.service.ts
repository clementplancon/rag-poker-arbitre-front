import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

type User = { id: number; email: string; plan: 'free'|'pro'|'admin' };
type LoginResp = { access_token: string; user: User };

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  private STORAGE_KEY = 'aprag.token';
  token = signal<string | null>(this.loadToken());
  me = signal<User | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  private loadToken(): string | null {
    try { return localStorage.getItem(this.STORAGE_KEY); } catch { return null; }
  }
  private saveToken(tok: string | null) {
    try {
      if (tok) localStorage.setItem(this.STORAGE_KEY, tok);
      else localStorage.removeItem(this.STORAGE_KEY);
    } catch {}
  }

  isAuthed(): boolean { return !!this.token(); }

  async signup(email: string, password: string) {
    this.loading.set(true); this.error.set(null);
    try {
      const res = await this.http.post<LoginResp>('/auth/signup', { email, password }).toPromise();
      if (!res) throw new Error('Réponse invalide');
      this.token.set(res.access_token);
      this.saveToken(res.access_token);
      this.me.set(res.user);
      return res.user;
    } catch (e: any) {
      this.error.set(e?.error?.message ?? e?.message ?? 'Erreur signup');
      throw e;
    } finally { this.loading.set(false); }
  }

  async login(email: string, password: string) {
    this.loading.set(true); this.error.set(null);
    try {
      const res = await this.http.post<LoginResp>('/auth/login', { email, password }).toPromise();
      if (!res) throw new Error('Réponse invalide');
      this.token.set(res.access_token);
      this.saveToken(res.access_token);
      this.me.set(res.user);
      return res.user;
    } catch (e: any) {
      this.error.set(e?.error?.message ?? e?.message ?? 'Erreur login');
      throw e;
    } finally { this.loading.set(false); }
  }

  async loadMe() {
    if (!this.token()) { this.me.set(null); return null; }
    try {
      const user = await this.http.get<User>('/auth/me').toPromise();
      this.me.set(user ?? null);
      return user;
    } catch {
      // token KO
      this.logout();
      return null;
    }
  }

  logout() {
    this.token.set(null);
    this.me.set(null);
    this.saveToken(null);
  }
}
