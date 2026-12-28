import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SpeechRecognitionService } from './speech-recognition.service';

class MockSpeechRecognition {
  public static latest: MockSpeechRecognition | null = null;
  public continuous = true;
  public interimResults = false;
  public lang = '';
  public maxAlternatives = 1;
  public onstart: (() => void) | null = null;
  public onend: (() => void) | null = null;
  public onerror: (() => void) | null = null;
  public onresult: ((event: unknown) => void) | null = null;
  public start = vi.fn(() => {
    this.onstart?.();
  });
  public stop = vi.fn(() => {
    this.onend?.();
  });

  public constructor() {
    MockSpeechRecognition.latest = this;
  }
}

describe('SpeechRecognitionService', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['SpeechRecognition'];
    delete (window as unknown as Record<string, unknown>)['webkitSpeechRecognition'];
    MockSpeechRecognition.latest = null;
  });

  it('captures interim and final transcripts and supports toggle/error recovery', () => {
    (window as unknown as Record<string, unknown>)['SpeechRecognition'] = MockSpeechRecognition;

    const service = TestBed.inject(SpeechRecognitionService);
    const rec = MockSpeechRecognition.latest;
    if (!rec) {
      throw new Error('MockSpeechRecognition was not instantiated');
    }
    expect(service.supported()).toBe(true);

    service.toggle();
    expect(service.listening()).toBe(true);
    expect(rec.lang).toBe('pt-BR');

    // Calling start while already listening is a no-op
    service.start();
    expect(rec.start).toHaveBeenCalledTimes(1);

    rec.onresult?.({
      resultIndex: 0,
      results: {
        length: 2,
        0: { isFinal: false, 0: { transcript: 'horários da ' } },
        1: { isFinal: true, 0: { transcript: 'biblioteca' } },
      },
    });
    expect(service.finalTranscript()).toBe('biblioteca');
    expect(service.interimTranscript()).toBe('');

    rec.onresult?.({
      resultIndex: 0,
      results: {
        length: 1,
        0: { isFinal: false, 0: { transcript: 'parcial' } },
      },
    });
    expect(service.interimTranscript()).toBe('parcial');

    service.toggle();
    expect(service.listening()).toBe(false);

    rec.onerror?.();
    expect(service.listening()).toBe(false);

    rec.start.mockImplementationOnce(() => {
      throw new Error('blocked');
    });
    service.start();
    expect(service.listening()).toBe(false);

    rec.stop.mockImplementationOnce(() => {
      throw new Error('stop error');
    });
    service.stop();
    expect(service.listening()).toBe(false);
  });

  it('handles missing browser API and server platform safely', () => {
    const unsupported = TestBed.inject(SpeechRecognitionService);
    expect(unsupported.supported()).toBe(false);
    unsupported.start();
    unsupported.stop();
    unsupported.toggle();

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const serverService = TestBed.inject(SpeechRecognitionService);
    expect(serverService.supported()).toBe(false);
  });
});
