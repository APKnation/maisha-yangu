import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api.config';

/** The auth interceptor adds the token; this only knows the gateway address. */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  get<T>(path: string, params: Record<string, string> = {}) {
    return this.http.get<T>(`${API_URL}${path}`, { params });
  }

  post<T>(path: string, body: unknown) {
    return this.http.post<T>(`${API_URL}${path}`, body);
  }

  patch<T>(path: string, body: unknown) {
    return this.http.patch<T>(`${API_URL}${path}`, body);
  }

  delete(path: string) {
    return this.http.delete(`${API_URL}${path}`);
  }
}
