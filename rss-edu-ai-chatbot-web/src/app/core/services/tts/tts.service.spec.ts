import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TtsService } from './tts.service';

interface MockUtterance {
  text: string;
  lang: string;
  rate: number;
  voice?: SpeechSynthesisVoice;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
}

describe('TtsService', () => {
  const originalSpeech = window.speechSynthesis;
  const originalUtterance = globalThis.SpeechSynthesisUtterance;
  let spoken: MockUtterance[] = [];
  let cancelMock: ReturnType<typeof vi.fn>;
  let speakMock: ReturnType<typeof vi.fn>;
  let voicesMock: SpeechSynthesisVoice[] = [];

  beforeEach(() => {
    spoken = [];
    cancelMock = vi.fn();
    speakMock = vi.fn((utt: MockUtterance) => {
      spoken.push(utt);
    });
    voicesMock = [
      { name: 'Google português do Brasil', lang: 'pt-BR' } as SpeechSynthesisVoice,
    ];

    class FakeUtterance implements MockUtterance {
      public lang = '';
      public rate = 1;
      public voice?: SpeechSynthesisVoice;
      public onstart: (() => void) | null = null;
      public onend: (() => void) | null = null;
      public onerror: (() => void) | null = null;
      public constructor(public text: string) {}
    }

    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: FakeUtterance,
    });
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: {
        cancel: cancelMock,
        speak: speakMock,
        getVoices: () => voicesMock,
      },
    });
  });

  afterEach(() => {
    Object.defineProperty(window, 'speechSynthesis', {
      configurable: true,
      value: originalSpeech,
    });
    Object.defineProperty(globalThis, 'SpeechSynthesisUtterance', {
      configurable: true,
      value: originalUtterance,
    });
  });

  it('strips markdown, speaks long text in chunks, and handles lifecycle events', () => {
    const service = TestBed.inject(TtsService);
    expect(service.supported()).toBe(true);

    const longText =
      '**Título** com [link](https://example.com). ' +
      'Primeira frase longa com bastante informação para garantir a divisão correta em blocos acessíveis de leitura por voz para estudantes. ' +
      'Segunda frase também longa para ultrapassar duzentos e vinte caracteres e testar o encadeamento automático de chunks com calma e clareza.';

    service.speak(longText, 1.25, 'msg-1');
    expect(service.activeMessageId()).toBe('msg-1');
    expect(spoken.length).toBe(1);
    expect(spoken[0].text).not.toContain('**');
    expect(spoken[0].rate).toBe(1.25);

    spoken[0].onstart?.();
    expect(service.speaking()).toBe(true);

    spoken[0].onend?.();
    expect(spoken.length).toBe(2);

    spoken[1].onend?.();
    expect(service.speaking()).toBe(false);
    expect(service.activeMessageId()).toBeNull();
  });

  it('handles voice fallbacks, empty text, error callback, and stop', () => {
    voicesMock = [];
    const service = TestBed.inject(TtsService);

    service.speak('   ***   ');
    expect(speakMock).not.toHaveBeenCalled();

    service.speak('Olá estudante!', 1.0, 'msg-2');
    expect(spoken[0].lang).toBe('pt-BR');
    service.speak('Hello student!', 1.0, 'msg-3', 'en-US');
    expect(spoken[1].lang).toBe('en-US');
    spoken[1].onerror?.();
    expect(service.speaking()).toBe(false);
    expect(service.activeMessageId()).toBeNull();

    service.stop();
    expect(cancelMock).toHaveBeenCalled();
  });

  it('gracefully handles unsupported speechSynthesis or server platform', () => {
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const service = TestBed.inject(TtsService);
    expect(service.supported()).toBe(false);
    service.speak('Teste');
    service.stop();
    expect(service.speaking()).toBe(false);
  });
});
