import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface PaymentPayload {
  amount: number;
  date: string;
  note?: string;
}


@Injectable({ providedIn: 'root' })
export class DebtService {

  private api = 'http://localhost:8090/api/debts';

  constructor(private http: HttpClient) {}

  // --------------------------------------
  // 📌 Obtener deudas
  // --------------------------------------
  getOnline(familyId: number) {
    return this.http.get<any[]>(`${this.api}/family/${familyId}`);
  }

  getOffline() {
    return [];
  }

  // --------------------------------------
  // 📌 Crear deuda
  // --------------------------------------
  create(data: any) {
    return this.http.post(`${this.api}`, data);
  }

  // --------------------------------------
  // 📌 Actualizar deuda
  // --------------------------------------
  update(id: number, data: any) {
    return this.http.put(`${this.api}/${id}`, data);
  }

  // --------------------------------------
  // 📌 Eliminar deuda
  // --------------------------------------
  delete(id: number) {
    return this.http.delete(`${this.api}/${id}`);
  }

  // --------------------------------------
  // 💸 Registrar pago
  // --------------------------------------
  addPayment(debtId: number, data: PaymentPayload) {
  return this.http.post(`${this.api}/${debtId}/payments`, data);
}


}
