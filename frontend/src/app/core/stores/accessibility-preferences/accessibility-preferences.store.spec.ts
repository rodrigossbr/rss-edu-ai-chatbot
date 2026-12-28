import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideStateStoreConfig } from '@rssbr/state-store';
import { beforeEach, describe, expect, it } from 'vitest';
import { AccessibilityPreferencesStore } from './accessibility-preferences.store';

describe('AccessibilityPreferencesStore', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
    document.documentElement.style.removeProperty('--app-font-scale');
  });

  it('initializes with default dark theme and applies preferences to document', () => {
    TestBed.configureTestingModule({
      providers: [provideStateStoreConfig({ storage: 'local' })],
    });
    const store = TestBed.inject(AccessibilityPreferencesStore);
    TestBed.tick();

    expect(store.themeMode()).toBe('dark');
    expect(store.isDark()).toBe(true);
    expect(store.isHighContrast()).toBe(false);
    expect(store.fontScale()).toBe(1);
    expect(store.ttsRate()).toBe(1.15);
    expect(document.documentElement.style.getPropertyValue('--app-font-scale')).toBe('1');
  });

  it('toggles light/dark, high contrast, font scale clamping, and accessibility switches', () => {
    TestBed.configureTestingModule({
      providers: [provideStateStoreConfig({ storage: 'local' })],
    });
    const store = TestBed.inject(AccessibilityPreferencesStore);

    store.toggleLightDark();
    TestBed.tick();
    expect(store.themeMode()).toBe('light');
    expect(document.documentElement.classList.contains('light-theme')).toBe(true);

    store.toggleLightDark();
    expect(store.themeMode()).toBe('dark');

    store.toggleHighContrast();
    TestBed.tick();
    expect(store.themeMode()).toBe('high-contrast');
    expect(store.isHighContrast()).toBe(true);
    expect(document.documentElement.classList.contains('high-contrast-theme')).toBe(true);

    store.toggleHighContrast();
    expect(store.themeMode()).toBe('dark');

    store.adjustFontScale(0.5);
    expect(store.fontScale()).toBe(1.35);
    store.adjustFontScale(-1);
    expect(store.fontScale()).toBe(0.9);
    store.resetFontScale();
    expect(store.fontScale()).toBe(1);

    store.toggleVoiceAnnouncements();
    expect(store.voiceAnnouncements()).toBe(true);
    store.toggleAutoReadResponses();
    expect(store.autoReadResponses()).toBe(true);
    store.toggleSimplifiedMode();
    expect(store.simplifiedMode()).toBe(true);

    store.setTtsRate(2.5);
    expect(store.ttsRate()).toBe(1.6);
    store.setTtsRate(0.2);
    expect(store.ttsRate()).toBe(0.8);
  });

  it('skips DOM mutation when running on server platform', () => {
    TestBed.configureTestingModule({
      providers: [
        { provide: PLATFORM_ID, useValue: 'server' },
        provideStateStoreConfig({ storage: 'memory' }),
      ],
    });
    const store = TestBed.inject(AccessibilityPreferencesStore);
    TestBed.tick();

    expect(store.themeMode()).toBe('dark');
    expect(document.documentElement.classList.contains('light-theme')).toBe(false);
  });
});
