import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ActividadService {

  private api = 'http://localhost:8090/api/activity';

  constructor(private http: HttpClient) {}

  getOnline(familyId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.api}/family/${familyId}`);
  }

  // Datos de simulación offline si falla el backend
  getOffline(): any[] {
    return [
      {
        id: 1,
        text: 'Ingreso simulación',
        amount: 250,
        time: new Date().toLocaleString()
      },
      {
        id: 2,
        text: 'Gasto simulación',
        amount: -100,
        time: new Date().toLocaleString()
      }
    ];
  }

  create(activity: any): Observable<any> {
    return this.http.post<any>(this.api, activity);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.api}/${id}`);
  }
}
