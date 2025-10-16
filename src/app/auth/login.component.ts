import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-login',
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
  <div class="auth-wrap">
    <div class="card">
      <h2 class="auth-title">Connexion</h2>
      <form class="form" (ngSubmit)="submit()">
        <label>Email
          <input class="input" [(ngModel)]="email" name="email" type="email" required placeholder="vous@exemple.com" />
        </label>
        <label>Mot de passe
          <input class="input" [(ngModel)]="password" name="password" type="password" required placeholder="••••••••" />
        </label>
        <button class="btn primary" [disabled]="auth.loading()">Se connecter</button>
        @if (auth.error()) {
            <div class="err">{{ auth.error() }}</div>
        }
      </form>
      <p class="auth-footer" style="margin-top:10px">
        Pas de compte ?
        <a class="link" routerLink="/signup">Créer un compte</a>
      </p>
    </div>
  </div>
  `,
})
export class LoginComponent {
  auth = inject(AuthService);
  router = inject(Router);
  email = ''; password = '';

  async submit() {
    await this.auth.login(this.email.trim(), this.password);
    this.router.navigateByUrl('/');
  }
}
