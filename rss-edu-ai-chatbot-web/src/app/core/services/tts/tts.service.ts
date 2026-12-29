import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TtsService {
  public readonly supported = signal<boolean>(false);
  public readonly speaking = signal<boolean>(false);
  public readonly activeMessageId = signal<string | null>(null);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly synth: SpeechSynthesis | null;

  public constructor() {
    this.synth =
      this.isBrowser && typeof window.speechSynthesis !== 'undefined'
        ? window.speechSynthesis
        : null;
    this.supported.set(this.synth !== null);
  }

  public speak(
    text: string,
    rate = 1.15,
    messageId: string | null = null,
    lang: 'pt-BR' | 'en-US' = 'pt-BR',
  ): void {
    if (!this.synth) {
      return;
    }

    this.stop();
    const cleaned = this.stripMarkdown(text);
    if (!cleaned) {
      return;
    }

    const chunks = this.splitIntoChunks(cleaned);
    this.activeMessageId.set(messageId);
    this.speakChunk(chunks, 0, rate, lang);
  }

  public stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
    this.speaking.set(false);
    this.activeMessageId.set(null);
  }

  private speakChunk(
    chunks: readonly string[],
    index: number,
    rate: number,
    lang: 'pt-BR' | 'en-US',
  ): void {
    if (!this.synth || index >= chunks.length) {
      this.speaking.set(false);
      this.activeMessageId.set(null);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[index]);
    const voice = this.resolveVoice(lang);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = lang;
    }
    utterance.rate = rate;

    utterance.onstart = () => {
      this.speaking.set(true);
    };
    utterance.onend = () => {
      this.speakChunk(chunks, index + 1, rate, lang);
    };
    utterance.onerror = () => {
      this.speaking.set(false);
      this.activeMessageId.set(null);
    };

    this.synth.speak(utterance);
  }

  private resolveVoice(lang: 'pt-BR' | 'en-US'): SpeechSynthesisVoice | undefined {
    if (!this.synth || typeof this.synth.getVoices !== 'function') {
      return undefined;
    }
    const voices = this.synth.getVoices();
    const targetLower = lang.toLowerCase();
    const prefix = targetLower.slice(0, 2);
    return (
      voices.find((v) => v.name.includes('Google') && v.lang.toLowerCase().includes(targetLower)) ??
      voices.find((v) => v.lang.toLowerCase() === targetLower) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ??
      voices[0]
    );
  }

  private stripMarkdown(raw: string): string {
    return raw
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`#>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  private splitIntoChunks(text: string): string[] {
    if (text.length <= 200) {
      return [text];
    }

    const parts: string[] = [];
    let buffer = '';
    for (const sentence of text.split(/(?<=[.!?])\s+/)) {
      if ((buffer + ' ' + sentence).trim().length > 220 && buffer) {
        parts.push(buffer.trim());
        buffer = sentence;
      } else {
        buffer = buffer ? `${buffer} ${sentence}` : sentence;
      }
    }
    if (buffer.trim()) {
      parts.push(buffer.trim());
    }
    return parts;
  }
}
