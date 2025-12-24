import { Routes } from '@angular/router';
import { LoginComponent } from './auth/login/login';
import { RegisterComponent } from './auth/register/register';
import { DashboardComponent } from './dashboard/dashboard';
import { AuthGuard } from './auth/auth.guard';
import { AppShellComponent } from './layout/app-shell';

export const routes: Routes = [

 
  { path: 'auth/login', component: LoginComponent },
  { path: 'auth/register', component: RegisterComponent },

 
  {
    path: '',
    component: AppShellComponent,
    canActivate: [AuthGuard],
    children: [
      {
        path: 'dashboard',
        component: DashboardComponent,
        children: [
          {
            path: 'resumen',
            loadComponent: () =>
              import('./dashboard/components/resumen/resumen')
                .then(m => m.ResumenComponent)
          },
          {
            path: 'presupuestos',
            loadComponent: () =>
              import('./dashboard/components/presupuestos/presupuestos')
                .then(m => m.PresupuestosComponent)
          },
          {
            path: 'actividad',
            loadComponent: () =>
              import('./dashboard/components/actividad/actividad')
                .then(m => m.ActividadComponent)
          },
          {
            path: 'deudas',
            loadComponent: () =>
              import('./dashboard/components/deudas/deudas')
                .then(m => m.DeudasComponent)
          },
          {
            path: 'metas',
            loadComponent: () =>
              import('./dashboard/components/metas/metas')
                .then(m => m.MetasComponent)
          },
          { path: '', redirectTo: 'resumen', pathMatch: 'full' }
        ]
      }
    ]
  },


  { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
  { path: '**', redirectTo: 'auth/login' }
];

