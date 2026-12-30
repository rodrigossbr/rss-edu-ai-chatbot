import { TestBed } from '@angular/core/testing';
import {
  provideRssI18nTranslate,
  RssI18nTranslateService,
  RssI18nTranslateUtils,
} from '@rssbr/i18n-translate';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { EDU_CHATBOT_I18N_CONFIG } from './edu-chatbot-i18n.config';
import EduChatbotEnDictionary from './en.i18n';
import EduChatbotPtDictionary from './pt.i18n';

describe('EduChatbot i18n configuration', () => {
  const originalPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;

  beforeEach(() => {
    localStorage.clear();
    window.history.replaceState(null, '', '/');
  });

  afterEach(() => {
    window.history.replaceState(null, '', originalPath);
    localStorage.clear();
  });

  it('passes dictionary integrity verification between PT and EN catalogs', () => {
    expect(() => {
      RssI18nTranslateUtils.assertIntegrity(
        { pt: EduChatbotPtDictionary, en: EduChatbotEnDictionary },
        'pt',
      );
    }).not.toThrow();
  });

  it('respects ?lang=en over stored preference and toggles between PT and EN', async () => {
    localStorage.setItem('rss-edu-ai-chatbot:lang', 'pt');
    window.history.replaceState(null, '', '/?lang=en');

    TestBed.configureTestingModule({
      providers: [provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG)],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    TestBed.tick();

    expect(service.lang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(service.t('sendBtn')).toBe('Send');
    expect(service.t('fontResetAria', { percent: 110 })).toBe(
      'Current font size: 110 percent. Click to reset.',
    );

    await service.toggleLang();
    TestBed.tick();

    expect(service.lang()).toBe('pt');
    expect(document.documentElement.lang).toBe('pt-BR');
    expect(service.t('sendBtn')).toBe('Enviar');
    expect(new URL(window.location.href).searchParams.get('lang')).toBe('pt');

    await service.toggleLang();
    TestBed.tick();

    expect(service.lang()).toBe('en');
    expect(document.documentElement.lang).toBe('en');
    expect(service.t('sendBtn')).toBe('Send');
    expect(new URL(window.location.href).searchParams.get('lang')).toBe('en');
  });

  it('respects ?lang=pt-BR and ignores unknown lang query params', async () => {
    window.history.replaceState(null, '', '/?lang=pt-BR');
    TestBed.configureTestingModule({
      providers: [provideRssI18nTranslate({ ...EDU_CHATBOT_I18N_CONFIG, storage: 'memory' })],
    });

    const service = TestBed.inject(RssI18nTranslateService);
    await service.init();
    expect(service.lang()).toBe('pt');

    TestBed.resetTestingModule();
    window.history.replaceState(null, '', '/?lang=fr');
    TestBed.configureTestingModule({
      providers: [provideRssI18nTranslate({ ...EDU_CHATBOT_I18N_CONFIG, storage: 'memory' })],
    });
    const fallback = TestBed.inject(RssI18nTranslateService);
    await fallback.init();
    expect(['pt', 'en']).toContain(fallback.lang());
  });
});
