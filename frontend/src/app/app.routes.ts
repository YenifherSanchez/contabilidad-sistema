import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { ClientesComponent } from './features/admin/pages/clientes/clientes.component';
import { RegisterComponent } from './features/auth/pages/register/register.component';
import { RevisionComprobantesComponent } from './features/contador/pages/revision-comprobantes/revision-comprobantes.component';
import { PerfilComponent } from './features/portal/pages/perfil/perfil.component';
import { FacturasComponent } from './features/admin/pages/facturas/facturas';
import { CobrosComponent } from './features/admin/pages/cobros/cobros';
import { MisFacturasComponent } from './features/portal/pages/mis-facturas/mis-facturas.component';
import { SubirComprobanteComponent } from './features/portal/pages/subir-comprobante/subir-comprobante.component';
import { ContadoresComponent } from './features/admin/pages/contadores/contadores.component';
import { DashboardComponent } from './features/admin/pages/dashboard/dashboard.component';
import { MisComprobantesComponent } from './features/portal/pages/mis-comprobantes/mis-comprobantes.component';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    children: [
      { path: 'dashboard', component: DashboardComponent },
      { path: 'clientes', component: ClientesComponent },
      { path: 'contadores', component: ContadoresComponent },
      { path: 'facturas', component: FacturasComponent },
      { path: 'cobros', component: CobrosComponent },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
    ],
  },
  {
    path: 'contador',
    canActivate: [authGuard, roleGuard(['CONTADOR'])],
    children: [
      { path: 'revision', component: RevisionComprobantesComponent },
      { path: '', redirectTo: 'revision', pathMatch: 'full' },
    ],
  },
  {
    path: 'portal',
    canActivate: [authGuard, roleGuard(['USUARIO'])],
    children: [
      { path: 'perfil', component: PerfilComponent },
      { path: 'mis-facturas', component: MisFacturasComponent },
      { path: 'mis-comprobantes', component: MisComprobantesComponent },
      { path: 'subir-comprobante', component: SubirComprobanteComponent },
      { path: '', redirectTo: 'mis-facturas', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
