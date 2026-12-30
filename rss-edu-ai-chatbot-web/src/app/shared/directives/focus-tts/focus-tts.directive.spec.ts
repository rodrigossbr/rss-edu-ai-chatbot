import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { provideStateStoreConfig } from '@rssbr/state-store';
import { describe, expect, it, vi } from 'vitest';
import { EDU_CHATBOT_I18N_CONFIG } from '../../../core/i18n/edu-chatbot-i18n.config';
import { TtsService } from '../../../core/services/tts/tts.service';
import { AccessibilityPreferencesStore } from '../../../core/stores/accessibility-preferences/accessibility-preferences.store';
import { FocusTtsDirective } from './focus-tts.directive';

@Component({
  imports: [FocusTtsDirective],
  template: `
    <div appFocusTts>
      <button id="btn-pressed" type="button" aria-pressed="true">Alto Contraste</button>
      <button id="btn-off" type="button" aria-pressed="false" aria-label="Texto Simplificado">X</button>
      <a id="link-docs" href="#docs">Documentação</a>
      <span id="empty" tabindex="0"></span>
    </div>
  `,
})
class HostComponent {}

describe('FocusTtsDirective', () => {
  it('speaks element label, role, and state only during keyboard Tab navigation when enabled', async () => {
    const speakSpy = vi.fn();
    localStorage.clear();

    TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [
        provideStateStoreConfig({ storage: 'memory' }),
        provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
        { provide: TtsService, useValue: { speak: speakSpy } },
      ],
    });

    const fixture = TestBed.createComponent(HostComponent);
    const prefs = TestBed.inject(AccessibilityPreferencesStore);
    const i18n = TestBed.inject(RssI18nTranslateService);
    await i18n.setLang('pt');
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    const btnPressed = root.querySelector<HTMLElement>('#btn-pressed');
    const btnOff = root.querySelector<HTMLElement>('#btn-off');
    const linkDocs = root.querySelector<HTMLElement>('#link-docs');
    const emptyEl = root.querySelector<HTMLElement>('#empty');
    if (!btnPressed || !btnOff || !linkDocs || !emptyEl) {
      throw new Error('Expected host test elements to exist');
    }

    // Disabled by default
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    btnPressed.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).not.toHaveBeenCalled();

    // Enable voice announcements
    prefs.toggleVoiceAnnouncements();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab' }));
    btnPressed.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).toHaveBeenCalledWith('Alto Contraste, botão, ativado', prefs.ttsRate(), null, 'pt-BR');

    btnOff.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).toHaveBeenCalledWith('Texto Simplificado, botão, desativado', prefs.ttsRate(), null, 'pt-BR');

    linkDocs.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).toHaveBeenCalledWith('Documentação, link', prefs.ttsRate(), null, 'pt-BR');

    // English mode announces English role & state with en-US speech lang
    await i18n.setLang('en');
    btnPressed.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).toHaveBeenCalledWith('Alto Contraste, button, enabled', prefs.ttsRate(), null, 'en-US');

    // Empty element is ignored
    speakSpy.mockClear();
    emptyEl.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).not.toHaveBeenCalled();

    // Mouse interaction disables keyboard announcement
    document.dispatchEvent(new MouseEvent('mousedown'));
    btnPressed.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    expect(speakSpy).not.toHaveBeenCalled();
  });
});
