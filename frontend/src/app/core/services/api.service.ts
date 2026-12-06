import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth.service';

const API = 'http://localhost:3000';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  private headers(): HttpHeaders {
    const token = this.auth.getToken();
    return new HttpHeaders({
      Authorization: token ? `Bearer ${token}` : '',
      'Content-Type': 'application/json',
    });
  }

  get<T>(path: string) {
    return this.http.get<T>(`${API}${path}`, { headers: this.headers() });
  }

  post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${API}${path}`, body, { headers: this.headers() });
  }

  patch<T>(path: string, body: unknown) {
    return this.http.patch<T>(`${API}${path}`, body, { headers: this.headers() });
  }

  delete(path: string) {
    return this.http.delete(`${API}${path}`, { headers: this.headers() });
  }
}
