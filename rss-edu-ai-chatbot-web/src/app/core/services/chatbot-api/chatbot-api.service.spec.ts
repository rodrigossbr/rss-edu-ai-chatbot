import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRssI18nTranslate } from '@rssbr/i18n-translate';
import { afterEach, describe, expect, it } from 'vitest';
import { environment } from '../../../../environments/environment';
import { EDU_CHATBOT_I18N_CONFIG } from '../../i18n/edu-chatbot-i18n.config';
import { ChatbotApiService } from './chatbot-api.service';

describe('ChatbotApiService', () => {
  const originalUrl = environment.apiBaseUrl;

  afterEach(() => {
    environment.apiBaseUrl = originalUrl;
  });

  it('connects to Cloud Run API when health and session succeed, then asks and sends feedback', async () => {
    environment.apiBaseUrl = 'https://edu-api.run.app/';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
      ],
    });

    const service = TestBed.inject(ChatbotApiService);
    const httpMock = TestBed.inject(HttpTestingController);
    expect(service.swaggerDocsUrl).toBe('https://edu-api.run.app/api/docs/');

    const initPromise = service.initialize();
    httpMock.expectOne('https://edu-api.run.app/api/health').flush({
      status: 'ok',
      service: 'rss-edu-ai-chatbot',
      version: '1.0.0',
      gemini_enabled: true,
      gemini_model: 'gemini-3.5-flash-lite',
      knowledge_source: 'embedded',
    });
    await Promise.resolve();
    httpMock.expectOne('https://edu-api.run.app/api/session').flush({ session_id: 42 });
    await initPromise;

    expect(service.connectionMode()).toBe('cloud-run');
    expect(service.sessionId()).toBe(42);

    const askPromise = service.ask('Olá', false, []);
    httpMock.expectOne('https://edu-api.run.app/api/ask').flush({
      answer: 'Resposta Cloud Run',
      intent: 'saudacao',
      source_type: 'system',
      ai_generated: false,
      simplified: false,
      recovery_applied: false,
    });
    const answer = await askPromise;
    expect(answer.answer).toBe('Resposta Cloud Run');

    const fbPromise = service.sendFeedback('Olá', 'Resposta', true, 'saudacao');
    httpMock.expectOne('https://edu-api.run.app/api/feedback').flush({ status: 'ok' });
    await fbPromise;

    // Feedback failure falls back silently to local demo
    const fbFailPromise = service.sendFeedback('Olá', 'Resposta', false, 'saudacao');
    httpMock
      .expectOne('https://edu-api.run.app/api/feedback')
      .flush('err', { status: 500, statusText: 'Server Error' });
    await fbFailPromise;

    // Ask failure switches gracefully to local demo
    const askFailPromise = service.ask('Olá', false, []);
    httpMock
      .expectOne('https://edu-api.run.app/api/ask')
      .flush('err', { status: 503, statusText: 'Unavailable' });
    const fallbackAnswer = await askFailPromise;
    expect(service.connectionMode()).toBe('local-demo');
    expect(fallbackAnswer.intent).toBe('feedback_recovery');

    httpMock.verify();
  });

  it('activates local demo immediately when apiBaseUrl is placeholder or empty', async () => {
    environment.apiBaseUrl = '__API_BASE_URL__';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
      ],
    });

    const service = TestBed.inject(ChatbotApiService);
    expect(service.swaggerDocsUrl).toBeNull();
    await service.initialize();
    expect(service.connectionMode()).toBe('local-demo');
    expect(service.sessionId()).not.toBeNull();

    const prevId = service.sessionId();
    service.resetSession();
    expect(service.sessionId()).not.toBe(prevId);

    await service.sendFeedback('Pergunta', 'Resposta', true, null);
    const res = await service.ask('Olá', false, []);
    expect(res.intent).toBe('saudacao');
  });

  it('falls back to local demo when health check fails', async () => {
    environment.apiBaseUrl = 'http://localhost:8000';
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
      ],
    });

    const service = TestBed.inject(ChatbotApiService);
    const httpMock = TestBed.inject(HttpTestingController);
    const initPromise = service.initialize();
    httpMock
      .expectOne('http://localhost:8000/api/health')
      .flush('offline', { status: 0, statusText: 'Offline' });
    await initPromise;

    expect(service.connectionMode()).toBe('local-demo');
    httpMock.verify();
  });
});
