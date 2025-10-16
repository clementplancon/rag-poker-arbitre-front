import { Routes } from '@angular/router';
import { ChatComponent } from './features/chat/chat.component';
import { LoginComponent } from './auth/login.component';
import { SignupComponent } from './auth/signup.component';
import { AuthGuard } from './shared/guards/auth.guard';

export const routes: Routes = [
  { path: '', canActivate: [AuthGuard], loadComponent: () => ChatComponent },
  { path: 'login', loadComponent: () => LoginComponent },
  { path: 'signup', loadComponent: () => SignupComponent },
  { path: '**', redirectTo: '' },
];
