import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { RssI18nTranslateService } from '@rssbr/i18n-translate';
import { firstValueFrom, timeout } from 'rxjs';
import { environment } from '../../../../environments/environment';
import {
  AskRequestPayload,
  AskResponsePayload,
  BackendConnectionMode,
  FeedbackRequestPayload,
  HealthResponsePayload,
} from '../../models/chat.models';
import { LocalDemoEngineService } from '../local-demo-engine/local-demo-engine.service';

@Injectable({ providedIn: 'root' })
export class ChatbotApiService {
  public readonly connectionMode = signal<BackendConnectionMode>('checking');
  public readonly healthInfo = signal<HealthResponsePayload | null>(null);
  public readonly sessionId = signal<number | null>(null);

  private readonly http = inject(HttpClient);
  private readonly localDemo = inject(LocalDemoEngineService);
  private readonly i18n = inject(RssI18nTranslateService);
  private readonly apiBaseUrl = this.sanitizeBaseUrl(environment.apiBaseUrl);
  private initPromise: Promise<void> | null = null;

  public get swaggerDocsUrl(): string | null {
    return this.apiBaseUrl ? `${this.apiBaseUrl}/api/docs/` : null;
  }

  public initialize(): Promise<void> {
    if (!this.apiBaseUrl) {
      this.activateLocalDemo();
      return Promise.resolve();
    }

    this.initPromise ??= this.connectToCloudRun();
    return this.initPromise;
  }

  public async ask(
    text: string,
    simplify: boolean,
    lastMessages: readonly { readonly role: 'user' | 'bot'; readonly text: string }[],
  ): Promise<AskResponsePayload> {
    if (this.connectionMode() === 'checking' && this.initPromise) {
      await this.initPromise;
    }

    const payload: AskRequestPayload = {
      text,
      session_id: this.sessionId(),
      simplify,
      last_messages: lastMessages,
    };

    if (this.connectionMode() === 'cloud-run' && this.apiBaseUrl) {
      try {
        return await firstValueFrom(
          this.http
            .post<AskResponsePayload>(`${this.apiBaseUrl}/api/ask`, payload)
            .pipe(timeout(25000)),
        );
      } catch {
        this.activateLocalDemo();
      }
    }

    return this.localDemo.ask(payload, this.i18n.lang() === 'en' ? 'en' : 'pt');
  }

  public async sendFeedback(
    userQuestion: string,
    botAnswer: string,
    helpful: boolean,
    detectedIntent: string | null,
  ): Promise<void> {
    const payload: FeedbackRequestPayload = {
      session_id: this.sessionId(),
      user_question: userQuestion.slice(0, 500),
      bot_answer: botAnswer.slice(0, 500),
      helpful,
      detected_intent: detectedIntent,
    };

    if (this.connectionMode() === 'cloud-run' && this.apiBaseUrl) {
      try {
        await firstValueFrom(
          this.http.post(`${this.apiBaseUrl}/api/feedback`, payload).pipe(timeout(8000)),
        );
        return;
      } catch {
        this.localDemo.recordFeedback(payload);
        return;
      }
    }

    this.localDemo.recordFeedback(payload);
  }

  public resetSession(): void {
    this.sessionId.set(this.localDemo.nextSessionId());
  }

  private async connectToCloudRun(): Promise<void> {
    try {
      const health = await firstValueFrom(
        this.http.get<HealthResponsePayload>(`${this.apiBaseUrl}/api/health`).pipe(timeout(18000)),
      );
      this.healthInfo.set(health);
      this.connectionMode.set('cloud-run');

      const session = await firstValueFrom(
        this.http
          .get<{ readonly session_id: number }>(`${this.apiBaseUrl}/api/session`)
          .pipe(timeout(10000)),
      );
      this.sessionId.set(session.session_id);
    } catch {
      this.activateLocalDemo();
    }
  }

  private activateLocalDemo(): void {
    this.connectionMode.set('local-demo');
    this.healthInfo.set(null);
    if (this.sessionId() === null) {
      this.sessionId.set(this.localDemo.nextSessionId());
    }
  }

  private sanitizeBaseUrl(raw: string): string {
    const trimmed = raw.trim().replace(/\/+$/, '');
    if (!trimmed || trimmed.includes('__API_BASE_URL__')) {
      return '';
    }
    return trimmed;
  }
}
