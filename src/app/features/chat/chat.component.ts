import { Component, effect, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RagService } from '../../shared/services/rag.service';
import { Mode, RagContext } from '../../shared/types';
import { MarkdownPipe } from '../../shared/pipes/markdown.pipe';
import { AuthService } from '../../shared/services/auth.service';
import { UserMenuComponent } from '../../shared/components/user-menu.component';

type HistMsg = { role: 'user'|'assistant'; content: string };

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, MarkdownPipe, UserMenuComponent],
  templateUrl: './chat.component.html',
  styleUrls: ['./chat.component.scss']
})
export class ChatComponent {
  private rag = inject(RagService);
  auth = inject(AuthService);

  @ViewChild('msgs', { static: true }) msgsRef!: ElementRef<HTMLDivElement>;

  // Zone de saisie
  questionModel = '';

  // État
  mode = signal<Mode>('debutant');
  loading = signal(false);

  // Historique & contexte
  messages = signal<HistMsg[]>([]);
  contexts = signal<RagContext[]>([]);

  // Réponse en cours (streaming) – affichée en "bulle temporaire"
  draftAnswer = signal('');

  // Filtres UI (facultatifs)
  formats = ['associatif', 'croupier', 'cash', 'sng', 'home'];
  phases  = ['deal', 'preflop', 'postflop', 'showdown', 'penalties'];
  selectedFormats = signal<string[]>([]);
  selectedPhases  = signal<string[]>([]);

  private closeFn: (() => void) | null = null;

  constructor() {
    // Auto-scroll dès qu’un message/draft change
    effect(() => {
      // dépendances
      this.messages();
      this.draftAnswer();
      // laisse le DOM se peindre puis scroll
      queueMicrotask(() => this.scrollToBottom());
    });
  }

  get isSendDisabled(): boolean {
    return this.loading() || this.questionModel.trim().length === 0;
  }

  ngOnInit() {
    this.auth.loadMe();
  }

  private scrollToBottom() {
    const el = this.msgsRef?.nativeElement;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }

  showHint = false;

  onToggleArbitre(e: Event) {
    const checked = (e.target as HTMLInputElement).checked;
    this.mode.set(checked ? 'arbitre' : 'debutant');
  }

  toggleArr(arrSig: ReturnType<typeof signal<string[]>>, v: string) {
    const set = new Set(arrSig());
    set.has(v) ? set.delete(v) : set.add(v);
    arrSig.set([...set]);
  }

  // Entrée = envoyer ; Shift+Entrée = nouvelle ligne
  onKeydown(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      this.onAsk();
    }
  }

  async onAsk() {
    if (this.isSendDisabled) return;

    if (this.closeFn) { this.closeFn(); this.closeFn = null; }

    const raw = this.questionModel.trim();
    const q = this.decorateQuestion(raw, {
      format: this.selectedFormats(),
      phase: this.selectedPhases(),
    });

    this.messages.set([...this.messages(), { role: 'user', content: q }]);
    this.draftAnswer.set('');
    this.loading.set(true);
    this.contexts.set([]); // si jamais utilisé côté admin

    const { stream$, close } = await this.rag.askSse(q, this.mode(), this.messages());
    this.closeFn = close;

    const sub = stream$.subscribe({
      next: (chunk: string) => {
        if (chunk === '[DONE]') return;
        if (chunk.startsWith('[[ERROR]]')) {
          this.draftAnswer.update(a => a + '\n' + chunk);
          return;
        }
        this.draftAnswer.update(a => a + chunk);
      },
      error: () => {
        this.loading.set(false);
        this.closeFn = null;
      },
      complete: () => {
        const final = this.draftAnswer().trim();
        if (final) this.messages.set([...this.messages(), { role: 'assistant', content: final }]);
        this.draftAnswer.set('');
        this.loading.set(false);
        this.closeFn = null;
        sub.unsubscribe();
      },
    });

    this.questionModel = '';
  }

  private decorateQuestion(q: string, extra?: { format?: string[]; phase?: string[] }) {
    const tags: string[] = [];
    if (extra?.format?.length) tags.push(`format=${extra.format.join(',')}`);
    if (extra?.phase?.length) tags.push(`phase=${extra.phase.join(',')}`);
    return tags.length ? `${q} (meta: ${tags.join('; ')})` : q;
  }
}
