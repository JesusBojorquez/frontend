import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ThemeService } from '../services/theme.service';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet 
  ],
  templateUrl: './app-shell.html',
  styleUrls: ['./app-shell.scss']
})
export class AppShellComponent {

  constructor(
    public theme: ThemeService,
    private auth: AuthService
  ) {}

  logout() {
    this.auth.logout();
  }
isLoggedIn(): boolean {
  return this.auth.isLoggedIn();
}


}
