import {
  Inject,
  Injectable,
  PLATFORM_ID,
  signal,
  WritableSignal,
} from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { isPlatformBrowser } from '@angular/common';
import {
  AuthResponse,
  LoginDto,
  RegisterDto,
  User,
} from '../models/user.model';
import { API_URL } from '../api.config';

const TOKEN_KEY = 'pocket_auth_token';
const USER_KEY = 'pocket_auth_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private currentUser: WritableSignal<User | null>;
  currentUser$: Observable<User | null>;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {
    this.currentUser = signal<User | null>(this.getStoredUser());
    this.currentUser$ = toObservable(this.currentUser);
  }

  private getStorage(): Storage | null {
    return isPlatformBrowser(this.platformId) ? localStorage : null;
  }

  private getStoredUser(): User | null {
    const storage = this.getStorage();
    if (!storage) return null;
    try {
      const raw = storage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  private setSession(response: AuthResponse): void {
    const storage = this.getStorage();
    if (storage) {
      storage.setItem(TOKEN_KEY, response.accessToken);
      storage.setItem(USER_KEY, JSON.stringify(response.user));
    }
    this.currentUser.set(response.user);
  }

  clearSession(): void {
    const storage = this.getStorage();
    if (storage) {
      storage.removeItem(TOKEN_KEY);
      storage.removeItem(USER_KEY);
    }
    this.currentUser.set(null);
  }

  getToken(): string | null {
    const storage = this.getStorage();
    if (!storage) return null;
    return storage.getItem(TOKEN_KEY);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getCurrentUser(): User | null {
    return this.currentUser();
  }

  register(dto: RegisterDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, dto).pipe(
      tap((res) => this.setSession(res))
    );
  }

  login(dto: LoginDto): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, dto).pipe(
      tap((res) => this.setSession(res))
    );
  }

  me(): Observable<User> {
    return this.http.get<User>(`${API_URL}/auth/me`);
  }

  logout(): void {
    this.clearSession();
  }
}
