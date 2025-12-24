import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

export interface SummaryResponse {
  totalBudget: number;
  totalSpent: number;
  totalSaved: number;
  totalDebt: number;
}

@Injectable({ providedIn: 'root' })
export class SummaryService {

  private api = 'http://localhost:8090/api/summary';

  // EVENTO GLOBAL
  private refresh$ = new Subject<void>();

  constructor(private http: HttpClient) {}

  getSummary(familyId: number): Observable<SummaryResponse> {
    return this.http.get<SummaryResponse>(`${this.api}/${familyId}`);
  }

  // Emitir refresh
  notifyRefresh() {
    this.refresh$.next();
  }

  // Escuchar refresh
  onRefresh(): Observable<void> {
    return this.refresh$.asObservable();
  }
getByCategory(familyId: number) {
  return this.http.get<any[]>(`${this.api}/categories/${familyId}`);
}


}
