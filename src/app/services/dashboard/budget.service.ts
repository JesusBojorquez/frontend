import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Budget {
  id?: number;
  category: string;
  limitAmount: number;
  icon: string;
  family?: { id: number };
}

@Injectable({ providedIn: 'root' })
export class BudgetService {

  private api = 'http://localhost:8090/api/budgets';

  constructor(private http: HttpClient) {}

  // 🔵 Traer presupuestos de la familia (online)
  getOnline(familyId: number) {
    return this.http.get<Budget[]>(`${this.api}/family/${familyId}`);
  }

  // 🟡 Datos de ejemplo (offline / fallback)
  getOffline(): Budget[] {
    return [
      { id: 1, category: 'Super',    limitAmount: 4000, icon: '🛒' },
      { id: 2, category: 'Gasolina', limitAmount: 2000, icon: '⛽' },
      { id: 3, category: 'Streaming', limitAmount: 500, icon: '🎬' }
    ];
  }

  // 🟢 Crear
  create(data: Budget) {
    return this.http.post<Budget>(this.api, data);
  }

  // 🔵 Editar
  update(id: number, data: Budget) {
    return this.http.put<Budget>(`${this.api}/${id}`, data);
  }

  // 🔴 Eliminar
  delete(id: number) {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
