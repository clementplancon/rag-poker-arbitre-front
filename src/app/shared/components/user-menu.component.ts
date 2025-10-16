import { Component, HostListener, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../shared/services/auth.service';
import { QuotaBadgeComponent } from './quota-badge.component';
import { LucideAngularModule, UserCog, LogOutIcon } from 'lucide-angular';


@Component({
  standalone: true,
  selector: 'app-user-menu',
  imports: [CommonModule, QuotaBadgeComponent, LucideAngularModule],
  template: `
  <div class="user-menu">
    <button class="btn menu-btn" type="button" (click)="toggle()">
    <lucide-icon [img]="UserCog" size="20"></lucide-icon>
    </button>

    @if (open()) {
      <div class="menu card">
        <div class="row">
          <div class="email">{{ auth.me()?.email }}</div>
          <app-quota-badge />
        </div>
        <button class="btn primary full" (click)="logout()">
          <lucide-icon [img]="LogOutIcon" size="16"></lucide-icon>
          Déconnexion
        </button>
      </div>
    }
  </div>
  `,
  styles: [`
    .user-menu { position: relative; }

    .menu-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;
      width: 38px;
      height: 38px;
      border: 1px solid rgba(230,195,106,.35);
      background: rgba(230,195,106,.12);
      color: #e6c36a;
      border-radius: 10px;
      cursor: pointer;
      transition: background .2s ease, transform .2s ease;
    }
    .menu-btn:hover {
      background: rgba(230,195,106,.25);
      transform: translateY(-1px);
    }
    .chev {
      transition: transform .2s ease;
    }
    .chev.open {
      transform: rotate(180deg);
    }

    .menu {
      position: absolute;
      right: 0;
      top: 44px;
      min-width: 260px;
      z-index: 20;
      display: grid;
      gap: 10px;
      padding: 12px;
      backdrop-filter: blur(4px);
      background: rgba(15, 61, 46, 0.85);
      border: 1px solid rgba(230,195,106,.3);
      border-radius: 12px;
    }

    .row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .email {
      color: #f6f7f6;
      font-size: 14px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .full {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 6px;
    }
  `]
})
export class UserMenuComponent {
    readonly UserCog = UserCog;
    readonly LogOutIcon = LogOutIcon;
  auth = inject(AuthService);
  open = signal(false);

  toggle() { this.open.update(v => !v); }
  logout() { this.auth.logout(); this.open.set(false); }

  @HostListener('document:click', ['$event'])
  outside(ev: MouseEvent) {
    const target = ev.target as HTMLElement;
    if (!target.closest('.user-menu')) this.open.set(false);
  }
}
