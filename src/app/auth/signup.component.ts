import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../shared/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-signup',
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
  <div class="auth-wrap">
    <div class="card">
      <h2 class="auth-title">Créer un compte</h2>
      <form class="form" (ngSubmit)="submit()">
        <label>Email
          <input class="input" [(ngModel)]="email" name="email" type="email" required placeholder="vous@exemple.com" />
        </label>
        <label>Mot de passe
          <input class="input" [(ngModel)]="password" name="password" type="password" required minlength="6" placeholder="••••••••" />
        </label>
        <button class="btn primary" [disabled]="auth.loading()">Créer et se connecter</button>
        @if (auth.error()) {
            <div class="err">{{ auth.error() }}</div>
        }

      </form>
      <p class="auth-footer" style="margin-top:10px">
        Déjà un compte ?
        <a class="link" routerLink="/login">Se connecter</a>
      </p>
    </div>
  </div>
  `,
})
export class SignupComponent {
  auth = inject(AuthService);
  router = inject(Router);
  email = ''; password = '';

  async submit() {
    await this.auth.signup(this.email.trim(), this.password);
    this.router.navigateByUrl('/');
  }
}
