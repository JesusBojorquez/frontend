import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs/operators';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private api = 'http://localhost:8090/api/auth';

  constructor(
    private http: HttpClient,
    private router: Router // ✅
  ) {}

  register(data: any) {
    return this.http.post(`${this.api}/register`, data)
      .pipe(tap((resp: any) => {
        localStorage.setItem('user', JSON.stringify(resp.user));
      }));
  }

  login(email: string, password: string) {
    return this.http.post(`${this.api}/login`, { email, password })
      .pipe(tap((resp: any) => {
        localStorage.setItem('user', JSON.stringify(resp.user));
      }));
  }

  logout() {
    localStorage.removeItem('user');   
    this.router.navigate(['/login']);  
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('user');
  }

  getUser() {
    const data = localStorage.getItem('user');
    return data ? JSON.parse(data) : null;
  }
}
