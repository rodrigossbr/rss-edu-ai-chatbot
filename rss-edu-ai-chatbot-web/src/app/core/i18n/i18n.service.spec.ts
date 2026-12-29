import { TestBed } from '@angular/core/testing';
import { provideStateStoreConfig } from '@rssbr/state-store';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { I18nService } from './i18n.service';

describe('I18nService', () => {
  const originalPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    window.history.replaceState(null, '', originalPath);
    localStorage.clear();
  });

  it('respects ?lang=en query param over saved preference and updates URL on toggle', () => {
    localStorage.setItem('rss-edu-ai-chatbot:lang', JSON.stringify({ data: { lang: 'pt' } }));
    window.history.replaceState(null, '', '/?lang=en');

    TestBed.configureTestingModule({
      providers: [provideStateStoreConfig({ storage: 'local' })],
    });

    const service = TestBed.inject(I18nService);
    TestBed.tick();

    expect(service.lang()).toBe('en');
    expect(service.speechLang()).toBe('en-US');
    expect(document.documentElement.lang).toBe('en');
    expect(service.t().sendBtn).toBe('Send');

    service.toggleLang();
    TestBed.tick();

    expect(service.lang()).toBe('pt');
    expect(service.speechLang()).toBe('pt-BR');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(new URL(window.location.href).searchParams.get('lang')).toBe('pt');
  });

  it('respects ?lang=pt-BR and ignores unknown lang query params', () => {
    window.history.replaceState(null, '', '/?lang=pt-BR');
    TestBed.configureTestingModule({
      providers: [provideStateStoreConfig({ storage: 'memory' })],
    });

    const service = TestBed.inject(I18nService);
    expect(service.lang()).toBe('pt');

    TestBed.resetTestingModule();
    window.history.replaceState(null, '', '/?lang=fr');
    TestBed.configureTestingModule({
      providers: [provideStateStoreConfig({ storage: 'memory' })],
    });
    const fallback = TestBed.inject(I18nService);
    expect(['pt', 'en']).toContain(fallback.lang());
  });
});
