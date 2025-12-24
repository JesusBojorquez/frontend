import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class PresupuestosService {

  private api = 'http://localhost:8090/api/budgets';

  constructor(private http: HttpClient) {}

  // 🔵 MODO ONLINE
  getBudgetsOnline(familyId: number) {
    return this.http.get(`${this.api}/family/${familyId}`);
  }

  saveBudgetOnline(data: any) {
    return this.http.post(this.api, data);
  }

  // 🟡 MODO OFFLINE
  getOffline() {
    const data = localStorage.getItem('budgets');
    return data ? JSON.parse(data) : [];
  }

  saveOffline(budgets: any[]) {
    localStorage.setItem('budgets', JSON.stringify(budgets));
  }
}
