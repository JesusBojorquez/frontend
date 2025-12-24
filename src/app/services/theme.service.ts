import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {

  private dark = false;

  constructor() {
    // Restaurar tema guardado
    const saved = localStorage.getItem('theme');
    this.dark = saved === 'dark';
    document.body.classList.toggle('dark-mode', this.dark);
  }

  toggleTheme() {
    this.dark = !this.dark;
    document.body.classList.toggle('dark-mode', this.dark);
    localStorage.setItem('theme', this.dark ? 'dark' : 'light');
  }

  isDark(): boolean {
    return this.dark;
  }
}
