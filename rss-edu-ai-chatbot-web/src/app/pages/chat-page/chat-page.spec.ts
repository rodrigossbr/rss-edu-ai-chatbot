import { provideHttpClient } from '@angular/common/http';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { provideStateStoreConfig } from '@rssbr/state-store';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EDU_CHATBOT_I18N_CONFIG } from '../../core/i18n/edu-chatbot-i18n.config';
import { ChatbotApiService } from '../../core/services/chatbot-api/chatbot-api.service';
import { SpeechRecognitionService } from '../../core/services/speech-recognition/speech-recognition.service';
import { TtsService } from '../../core/services/tts/tts.service';
import { VlibrasService } from '../../core/services/vlibras/vlibras.service';
import { AccessibilityPreferencesStore } from '../../core/stores/accessibility-preferences/accessibility-preferences.store';
import { ChatPageComponent } from './chat-page';

describe('ChatPageComponent', () => {
  let speakSpy: ReturnType<typeof vi.fn>;
  let stopSpy: ReturnType<typeof vi.fn>;
  let speakingSignal: ReturnType<typeof signal<boolean>>;
  let activeMessageIdSignal: ReturnType<typeof signal<string | null>>;
  let listeningSignal: ReturnType<typeof signal<boolean>>;
  let finalTranscriptSignal: ReturnType<typeof signal<string>>;
  let toggleSttSpy: ReturnType<typeof vi.fn>;
  let openVlibrasSpy: ReturnType<typeof vi.fn>;
  let translateSpy: ReturnType<typeof vi.fn>;

  const queryEl = (root: HTMLElement, selector: string): HTMLElement => {
    const el = root.querySelector<HTMLElement>(selector);
    if (!el) {
      throw new Error(`Expected element matching "${selector}"`);
    }
    return el;
  };

  beforeEach(async () => {
    localStorage.clear();
    speakSpy = vi.fn();
    stopSpy = vi.fn();
    speakingSignal = signal(false);
    activeMessageIdSignal = signal<string | null>(null);
    listeningSignal = signal(false);
    finalTranscriptSignal = signal('');
    toggleSttSpy = vi.fn();
    openVlibrasSpy = vi.fn().mockResolvedValue(undefined);
    translateSpy = vi.fn().mockResolvedValue(undefined);

    TestBed.configureTestingModule({
      imports: [ChatPageComponent],
      providers: [
        provideHttpClient(),
        provideStateStoreConfig({ storage: 'memory' }),
        provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
        {
          provide: ChatbotApiService,
          useValue: {
            connectionMode: signal<'cloud-run' | 'local-demo' | 'checking'>('local-demo'),
            swaggerDocsUrl: 'https://edu-api.run.app/api/docs/',
            initialize: vi.fn().mockResolvedValue(undefined),
            ask: vi.fn().mockImplementation((text: string, simplify: boolean) =>
              Promise.resolve({
                answer: `Resposta para: ${text}`,
                intent: simplify ? 'generativo_simplificado' : 'generativo',
                source_type: 'generative' as const,
                ai_generated: true,
                simplified: simplify,
                recovery_applied: false,
              }),
            ),
            sendFeedback: vi.fn().mockResolvedValue(undefined),
            resetSession: vi.fn(),
          },
        },
        {
          provide: TtsService,
          useValue: {
            supported: signal(true),
            speaking: speakingSignal,
            activeMessageId: activeMessageIdSignal,
            speak: speakSpy,
            stop: stopSpy,
          },
        },
        {
          provide: SpeechRecognitionService,
          useValue: {
            supported: signal(true),
            listening: listeningSignal,
            interimTranscript: signal(''),
            finalTranscript: finalTranscriptSignal,
            toggle: toggleSttSpy,
          },
        },
        {
          provide: VlibrasService,
          useValue: {
            loading: signal(false),
            init: vi.fn().mockResolvedValue(undefined),
            openWidget: openVlibrasSpy,
            translateElement: translateSpy,
          },
        },
      ],
    });
    await TestBed.inject(RssI18nTranslateService).setLang('pt');
  });

  it('renders welcome message, handles prompt submission, AI transparency TTS, VLibras, simplify, feedback, and modal', async () => {
    const fixture = TestBed.createComponent(ChatPageComponent);
    const prefs = TestBed.inject(AccessibilityPreferencesStore);
    const api = TestBed.inject(ChatbotApiService);
    fixture.detectChanges();

    const host = fixture.nativeElement as HTMLElement;
    expect(host.textContent).toContain('RSS Edu AI Chatbot');
    expect(host.textContent).toContain('ED');

    // Welcome message has Ouvir + Ver em Libras buttons immediately, and top bar has Abrir VLibras
    queryEl(host, 'button[aria-label="Abrir painel do intérprete virtual VLibras"]').click();
    expect(openVlibrasSpy).toHaveBeenCalledTimes(1);

    // Voice transcript populates draft input
    finalTranscriptSignal.set('Quais os horários da biblioteca?');
    TestBed.tick();
    fixture.detectChanges();

    const form = queryEl(host, 'form');
    form.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    fixture.detectChanges();

    expect(api.ask).toHaveBeenCalledWith('Quais os horários da biblioteca?', false, expect.any(Array));
    expect(host.textContent).toContain('Texto gerado por IA generativa');

    // Speak the AI-generated response (second Ouvir button, since welcome message also has Ouvir)
    const speakButtons = host.querySelectorAll<HTMLButtonElement>(
      'button[aria-label="Ouvir esta resposta em voz alta"]',
    );
    expect(speakButtons.length).toBe(2);
    speakButtons.item(1).click();
    expect(speakSpy).toHaveBeenCalledWith(
      expect.stringContaining('Aviso de transparência: texto gerado por inteligência artificial'),
      prefs.ttsRate(),
      expect.any(String),
      'pt-BR',
    );

    const lastBotId = String(speakSpy.mock.calls[0]?.[2] ?? '');
    speakingSignal.set(true);
    activeMessageIdSignal.set(lastBotId);
    fixture.detectChanges();
    queryEl(host, 'button[aria-label="Parar leitura desta resposta"]').click();
    expect(stopSpy).toHaveBeenCalled();

    // VLibras trigger
    queryEl(host, 'button[aria-label="Traduzir esta resposta em Libras usando VLibras"]').click();
    expect(translateSpy).toHaveBeenCalled();

    // Feedback positive & negative
    queryEl(host, 'button[aria-label="Marcar resposta como útil"]').click();
    expect(api.sendFeedback).toHaveBeenCalledWith(
      'Quais os horários da biblioteca?',
      expect.any(String),
      true,
      'generativo',
    );
    queryEl(host, 'button[aria-label*="não útil"]').click();
    expect(api.sendFeedback).toHaveBeenCalledWith(
      'Quais os horários da biblioteca?',
      expect.any(String),
      false,
      'generativo',
    );

    // Simplify action
    prefs.toggleAutoReadResponses();
    queryEl(host, 'button[aria-label*="versão simplificada"]').click();
    await fixture.whenStable();
    fixture.detectChanges();
    expect(api.ask).toHaveBeenCalledWith('Quais os horários da biblioteca?', true, expect.any(Array));

    // Voice toggle
    queryEl(host, '.composer__voice').click();
    expect(toggleSttSpy).toHaveBeenCalledWith('pt-BR');

    // Language toggle updates UI, suggestions, and welcome message
    queryEl(host, '.lang-btn').click();
    TestBed.tick();
    fixture.detectChanges();
    expect(host.textContent).toContain('High Contrast');
    expect(host.textContent).toContain('Interactive Demo');
    expect(host.textContent).toContain('Send');
    queryEl(host, '.lang-btn').click();
    TestBed.tick();
    fixture.detectChanges();
    expect(host.textContent).toContain('Alto Contraste');

    // Rate change
    const rateSelect = queryEl(host, 'select[aria-label="Velocidade da síntese de voz"]');
    (rateSelect as HTMLSelectElement).value = '1.4';
    rateSelect.dispatchEvent(new Event('change'));
    expect(prefs.ttsRate()).toBe(1.4);

    // About modal open & close via escape
    queryEl(host, 'button[aria-label*="sobre o projeto"]').click();
    fixture.detectChanges();
    expect(host.querySelector('.modal-card')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    fixture.detectChanges();
    expect(host.querySelector('.modal-card')).toBeNull();

    // Suggestion click & new conversation reset
    queryEl(host, '.suggestion-pill').click();
    await fixture.whenStable();
    fixture.detectChanges();

    queryEl(host, '.a11y-chip--reset').click();
    fixture.detectChanges();
    expect(api.resetSession).toHaveBeenCalled();
  });
});
