import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class OfflineStorageService {

  private prefix = 'finanzas_familiares_';

  setItem<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch (e) {
      console.error('Error guardando en localStorage', e);
    }
  }

  getItem<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      if (!raw) return fallback;
      return JSON.parse(raw) as T;
    } catch (e) {
      console.error('Error leyendo de localStorage', e);
      return fallback;
    }
  }
}
