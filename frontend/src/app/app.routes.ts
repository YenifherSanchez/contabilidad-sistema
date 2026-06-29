import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { LoginComponent } from './features/auth/pages/login/login.component';
import { Clientes } from './features/admin/pages/clientes/clientes';
import { RegisterComponent } from './features/auth/pages/register/register.component'; // ✅ IMPORTAR

import { RevisionComponent } from './features/contador/pages/revision/revision.component';
import { RevisionComprobantesComponent } from './features/contador/pages/revision-comprobantes/revision-comprobantes.component';
import { PerfilComponent } from './features/portal/pages/perfil/perfil.component';
import { FacturasComponent } from './features/admin/pages/facturas/facturas';
import { CobrosComponent } from './features/admin/pages/cobros/cobros';
import { MisFacturasComponent } from './features/portal/pages/mis-facturas/mis-facturas';
import { SubirComprobanteComponent } from './features/portal/pages/subir-comprobante/subir-comprobante';

export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent }, // ✅ RUTA DIRECTA

  {
    path: 'admin',
    canActivate: [authGuard, roleGuard(['ADMIN'])],
    children: [
      { path: 'clientes', component: Clientes },
      { path: 'facturas', component: FacturasComponent },
      { path: 'cobros', component: CobrosComponent }, // ✅ MOVIDO DENTRO DE ADMIN
      { path: '', redirectTo: 'clientes', pathMatch: 'full' },
    ],
  },
  {
    path: 'contador',
    canActivate: [authGuard, roleGuard(['CONTADOR'])],
    children: [
      { path: 'revision', component: RevisionComprobantesComponent }, // ✅ USAR EL CORRECTO
      { path: '', redirectTo: 'revision', pathMatch: 'full' },
    ],
  },
  {
    path: 'portal',
    canActivate: [authGuard, roleGuard(['USUARIO'])],
    children: [
      { path: 'perfil', component: PerfilComponent },
      { path: 'mis-facturas', component: MisFacturasComponent },
      { path: 'subir-comprobante', component: SubirComprobanteComponent },
      { path: '', redirectTo: 'perfil', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
