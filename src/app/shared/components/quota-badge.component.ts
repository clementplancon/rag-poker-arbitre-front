import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth.service';

@Component({
  standalone: true,
  selector: 'app-quota-badge',
  imports: [CommonModule],
  template: `
    <span class="quota" [title]="tooltip()">
      {{ auth.me()?.plan || '—' | uppercase }}
    </span>
  `,
  styles: [`
    .quota {
      display:inline-flex; align-items:center; justify-content:center;
      min-width: 56px; padding: 2px 8px; margin-left: 8px;
      border-radius: 999px; border:1px solid rgba(230,195,106,.35);
      background: rgba(230,195,106,.12); color:#e6c36a; font-weight:600; font-size: 12px;
    }
  `]
})
export class QuotaBadgeComponent {
  auth = inject(AuthService);
  tooltip() {
    const plan = this.auth.me()?.plan ?? '—';
    return `Plan: ${plan}\nQuotas: affichage détaillé à venir`;
  }
}
