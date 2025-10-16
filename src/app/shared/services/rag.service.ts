import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, fromEvent, map, merge, race, takeUntil, filter } from 'rxjs';
import { RetrieveResponse, Mode, RagContext } from '../types';
import { environment } from '../../../environments/environments';
import { AuthService } from './auth.service';
import { EventSourcePolyfill } from 'event-source-polyfill';

type HistMsg = { role: 'user'|'assistant'; content: string };
type MetaPayload = { contexts: RagContext[]; citations?: string[] };

@Injectable({ providedIn: 'root' })
export class RagService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  retrieve(question: string, k = 12): Observable<RetrieveResponse> {
    const url = `${environment.apiBase}/rag/retrieve`;
    return this.http.post<RetrieveResponse>(url, { question, k });
  }

  private toBase64Utf8(obj: unknown): string {
    const json = typeof obj === 'string' ? obj : JSON.stringify(obj ?? '');
    const bytes = new TextEncoder().encode(json);
    let bin = ''; for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  async refreshQuota() {
    if (!this.auth.token()) return;
    await this.http.get('/quotas/status').toPromise();
  }
  
  async canAsk(): Promise<boolean> {
    try {
      const s: any = await this.http.get('/quotas/status').toPromise();
      return (s?.remaining?.messages ?? 0) > 0 && (s?.remaining?.tokens ?? 0) > 200; // marge
    } catch {
      return true; // en doute, on laisse passer
    }
  }

  async askSse(question: string, mode: Mode, history: HistMsg[]) {
    const ok = await this.canAsk();
    if (!ok) {
      // remonte une erreur utilisateur claire
      return {
        stream$: new Observable<string>((sub) => {
          sub.next('[[ERROR]] Limite quotidienne atteinte (plan gratuit). Réessaie demain ou passe en plan Pro.');
          sub.complete();
        }),
        meta$: new Observable<any>(),
        close: () => {},
      };
    }
    const token = this.auth.token() || '';

    // On sérialise uniquement ce dont l’API a besoin (si tu envoies l’historique)
    const payload = { q: question, mode, history };

    const controller = new AbortController();

    const stream$ = {
      subscribe: (observer: { next: (s: string) => void; error: (e:any)=>void; complete: ()=>void; }) => {
        const params = new URLSearchParams({ q: question, mode });
        const es = new EventSourcePolyfill(`/rag/ask?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        es.onmessage = (ev) => {
          observer.next(ev.data);
          if (ev.data === '[DONE]') {
            es.close();
            observer.complete();
          }
        };
        es.onerror = (err) => {
          es.close();
          observer.error(err);
        };
        es.addEventListener('meta', async (ev: any) => {
          try { await this.refreshQuota(); } catch {}
        });

        return { unsubscribe: () => { es.close(); controller.abort(); } };
      }
    };

    // en l’état, pas de meta$ (sources) — tu as choisi de ne plus les afficher
    return { stream$, close: () => controller.abort() };
  }
}
