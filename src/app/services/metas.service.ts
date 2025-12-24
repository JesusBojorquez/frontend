import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

const API_URL = 'http://localhost:8090/api/metas';

export interface MetaPayload {
  id?: number;
  title: string;
  target: number;
  saved: number;
  icon: string;
  createdAt?: string;
  family: { id: number };
}

@Injectable({
  providedIn: 'root'
})
export class MetaService {

  constructor(private http: HttpClient) {}

  getMetas(familyId: number): Observable<MetaPayload[]> {
    return this.http.get<MetaPayload[]>(`${API_URL}/family/${familyId}`);
  }

  createMeta(meta: MetaPayload): Observable<MetaPayload> {
    return this.http.post<MetaPayload>(API_URL, meta);
  }

  updateMeta(id: number, meta: MetaPayload): Observable<MetaPayload> {
    return this.http.put<MetaPayload>(`${API_URL}/${id}`, meta);
  }

  deleteMeta(id: number): Observable<void> {
    return this.http.delete<void>(`${API_URL}/${id}`);
  }

  // GET aportaciones
  getAportaciones(goalId: number): Observable<any[]> {
    return this.http.get<any[]>(`${API_URL}/${goalId}/aportaciones`);
  }

  // POST abonar
  abonar(goalId: number, amount: number, note: string = '') {
    return this.http.post(`${API_URL}/${goalId}/abonar`, {
      amount,
      note
    });
  }
}
