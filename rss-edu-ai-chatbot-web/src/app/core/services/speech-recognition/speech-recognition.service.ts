import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

interface SpeechRecognitionAlternativeLike {
  readonly transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  readonly [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    readonly [index: number]: SpeechRecognitionResultLike | undefined;
  };
}

interface SpeechRecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start(): void;
  stop(): void;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

interface WindowWithSpeech extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

@Injectable({ providedIn: 'root' })
export class SpeechRecognitionService {
  public readonly supported = signal<boolean>(false);
  public readonly listening = signal<boolean>(false);
  public readonly interimTranscript = signal<string>('');
  public readonly finalTranscript = signal<string>('');

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private recognition: SpeechRecognitionLike | null = null;

  public constructor() {
    if (!this.isBrowser) {
      return;
    }

    const win = window as WindowWithSpeech;
    const SpeechCtor = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      return;
    }

    const rec = new SpeechCtor();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'pt-BR';
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      this.listening.set(true);
    };
    rec.onend = () => {
      this.listening.set(false);
      this.interimTranscript.set('');
    };
    rec.onerror = () => {
      this.listening.set(false);
    };
    rec.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      let finalText = '';
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const res = event.results[i];
        const transcript = res?.[0]?.transcript ?? '';
        if (res?.isFinal) {
          finalText += transcript;
        } else {
          interim += transcript;
        }
      }

      if (interim) {
        this.interimTranscript.set(interim.trim());
      }
      if (finalText.trim()) {
        this.finalTranscript.set(finalText.trim());
        this.interimTranscript.set('');
      }
    };

    this.recognition = rec;
    this.supported.set(true);
  }

  public start(lang = 'pt-BR'): void {
    if (!this.recognition || this.listening()) {
      return;
    }
    this.finalTranscript.set('');
    this.recognition.lang = lang;
    try {
      this.recognition.start();
    } catch {
      this.listening.set(false);
    }
  }

  public stop(): void {
    if (!this.recognition) {
      return;
    }
    try {
      this.recognition.stop();
    } catch {
      this.listening.set(false);
    }
  }

  public toggle(lang = 'pt-BR'): void {
    if (this.listening()) {
      this.stop();
    } else {
      this.start(lang);
    }
  }
}
