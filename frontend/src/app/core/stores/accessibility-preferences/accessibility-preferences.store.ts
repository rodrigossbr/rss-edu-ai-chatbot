import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { AccessibilityPreferencesState, ThemeMode } from '../../models/chat.models';

@Injectable({ providedIn: 'root' })
export class AccessibilityPreferencesStore extends StateStoreService<AccessibilityPreferencesState> {
  public readonly themeMode = this.select((s) => s.themeMode);
  public readonly fontScale = this.select((s) => s.fontScale);
  public readonly voiceAnnouncements = this.select((s) => s.voiceAnnouncements);
  public readonly autoReadResponses = this.select((s) => s.autoReadResponses);
  public readonly ttsRate = this.select((s) => s.ttsRate);
  public readonly simplifiedMode = this.select((s) => s.simplifiedMode);

  public readonly isDark = computed(() => this.themeMode() === 'dark');
  public readonly isHighContrast = computed(() => this.themeMode() === 'high-contrast');

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  public constructor() {
    super('rss-edu-ai-chatbot', 'accessibility-preferences', {
      storage: 'local',
      syncTabs: true,
      ttlMs: null,
    });

    effect(() => {
      this.applyDocumentPreferences(this.themeMode(), this.fontScale());
    });
  }

  public override initialState(): AccessibilityPreferencesState {
    return {
      themeMode: 'dark',
      fontScale: 1,
      voiceAnnouncements: false,
      autoReadResponses: false,
      ttsRate: 1.15,
      simplifiedMode: false,
    };
  }

  public toggleLightDark(): void {
    const current = this.themeMode();
    const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
    this.update((state) => ({ ...state, themeMode: next }));
  }

  public toggleHighContrast(): void {
    const current = this.themeMode();
    const next: ThemeMode = current === 'high-contrast' ? 'dark' : 'high-contrast';
    this.update((state) => ({ ...state, themeMode: next }));
  }

  public adjustFontScale(delta: number): void {
    this.update((state) => ({
      ...state,
      fontScale: this.clampNumber(Number((state.fontScale + delta).toFixed(2)), 0.9, 1.35),
    }));
  }

  public resetFontScale(): void {
    this.update((state) => ({ ...state, fontScale: 1 }));
  }

  public toggleVoiceAnnouncements(): void {
    this.update((state) => ({ ...state, voiceAnnouncements: !state.voiceAnnouncements }));
  }

  public toggleAutoReadResponses(): void {
    this.update((state) => ({ ...state, autoReadResponses: !state.autoReadResponses }));
  }

  public setTtsRate(rate: number): void {
    this.update((state) => ({ ...state, ttsRate: this.clampNumber(rate, 0.8, 1.6) }));
  }

  public toggleSimplifiedMode(): void {
    this.update((state) => ({ ...state, simplifiedMode: !state.simplifiedMode }));
  }

  private applyDocumentPreferences(mode: ThemeMode, fontScale: number): void {
    if (!this.isBrowser) {
      return;
    }

    const root = document.documentElement;
    root.classList.toggle('light-theme', mode === 'light');
    root.classList.toggle('high-contrast-theme', mode === 'high-contrast');
    root.style.setProperty('--app-font-scale', String(fontScale));
  }

  private clampNumber(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }
}
