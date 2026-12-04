import { Routes } from '@angular/router';
import { connecte, invite, role } from './core/guards';
import { Shell } from './layout/shell';

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [invite], loadComponent: () => import('./pages/public/accueil').then(m => m.Accueil) },
  { path: 'connexion', canActivate: [invite], loadComponent: () => import('./pages/public/connexion').then(m => m.Connexion) },
  { path: 'inscription', canActivate: [invite], loadComponent: () => import('./pages/public/inscription').then(m => m.Inscription) },
  { path: 'mot-de-passe', loadComponent: () => import('./pages/public/mot-de-passe').then(m => m.MotDePasse) },
  { path: 'confirmer', loadComponent: () => import('./pages/public/confirmer').then(m => m.Confirmer) },
  {
    path: '', component: Shell, canActivate: [connecte], children: [
      { path: 'aujourdhui', title: "Aujourd'hui", loadComponent: () => import('./pages/aujourdhui').then(m => m.Aujourdhui) },
      { path: 'plan', title: 'Plan de révision', loadComponent: () => import('./pages/plan').then(m => m.Plan) },
      { path: 'devoirs', title: 'Devoirs', loadComponent: () => import('./pages/devoirs').then(m => m.Devoirs) },
      { path: 'modules', title: 'Modules', loadComponent: () => import('./pages/modules').then(m => m.Modules) },
      { path: 'modules/:id', title: 'Parcours', loadComponent: () => import('./pages/parcours').then(m => m.Parcours) },
      { path: 'modules/:id/examen', title: 'Examen blanc', data: { mode: 'examen' }, loadComponent: () => import('./pages/quiz').then(m => m.QuizPage) },
      { path: 'modules/:id/outils', title: 'Labo et atelier TD', loadComponent: () => import('./pages/outils').then(m => m.Outils) },
      { path: 'modules/:id/ccna3', title: 'Labo et commandes IOS', loadComponent: () => import('./pages/outils-ccna3').then(m => m.OutilsCcna3) },
      { path: 'niveaux/:id/fiche', title: 'Fiche', loadComponent: () => import('./pages/fiche').then(m => m.Fiche) },
      { path: 'niveaux/:id/cartes', title: 'Cartes', data: { mode: 'niveau' }, loadComponent: () => import('./pages/cartes').then(m => m.CartesPage) },
      { path: 'niveaux/:id/quiz', title: 'Quiz', data: { mode: 'niveau' }, loadComponent: () => import('./pages/quiz').then(m => m.QuizPage) },
      { path: 'cartes', title: 'Cartes à revoir', data: { mode: 'revision' }, loadComponent: () => import('./pages/cartes').then(m => m.CartesPage) },
      { path: 'carnet', title: "Carnet d'erreurs", loadComponent: () => import('./pages/carnet').then(m => m.Carnet) },
      { path: 'carnet/quiz', title: 'Rejouer mes erreurs', data: { mode: 'carnet' }, loadComponent: () => import('./pages/quiz').then(m => m.QuizPage) },
      { path: 'classement', title: 'Classement', loadComponent: () => import('./pages/classement').then(m => m.Classement) },
      { path: 'profil', title: 'Profil', loadComponent: () => import('./pages/profil').then(m => m.Profil) },
      { path: 'notifications', title: 'Notifications', loadComponent: () => import('./pages/notifications').then(m => m.Notifications) },
      { path: 'delegue', title: 'Espace délégué', canActivate: [role('DELEGUE')], loadComponent: () => import('./pages/delegue').then(m => m.Delegue) },
      { path: 'atelier', title: 'Atelier', canActivate: [role('CONTRIBUTEUR')], loadComponent: () => import('./pages/atelier').then(m => m.Atelier) },
      { path: 'admin', title: 'Administration', canActivate: [role('ADMIN')], loadComponent: () => import('./pages/admin').then(m => m.Admin) },
    ],
  },
  { path: '**', redirectTo: '' },
];
