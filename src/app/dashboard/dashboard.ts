import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthService } from '../services/auth.service';

// IMPORTACIÓN DE TODOS LOS COMPONENTES STANDALONE
import { PresupuestosComponent } from './components/presupuestos/presupuestos';
import { ActividadComponent } from './components/actividad/actividad';
import { DeudasComponent } from './components/deudas/deudas';
import { MetasComponent } from './components/metas/metas';
import { ResumenComponent } from './components/resumen/resumen';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,          // <- Para *ngIf
    PresupuestosComponent,
    ActividadComponent,
    DeudasComponent,
    MetasComponent,
    ResumenComponent
  ],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent implements OnInit {

  tab: string = 'presupuestos';
  user: any = null;

  constructor(private auth: AuthService) {}

  ngOnInit() {
    this.user = this.auth.getUser();
  }
}
