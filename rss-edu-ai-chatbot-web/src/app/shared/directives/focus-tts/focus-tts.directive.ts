import { Directive, inject } from '@angular/core';
import { RssI18nTranslateService } from '@rssbr/i18n-translate';
import { TtsService } from '../../../core/services/tts/tts.service';
import { AccessibilityPreferencesStore } from '../../../core/stores/accessibility-preferences/accessibility-preferences.store';

@Directive({
  selector: '[appFocusTts]',
  host: {
    '(document:keydown)': 'onKeydown($event)',
    '(document:mousedown)': 'onMouseDown()',
    '(focusin)': 'onFocusIn($event)',
  },
})
export class FocusTtsDirective {
  private readonly tts = inject(TtsService);
  private readonly prefs = inject(AccessibilityPreferencesStore);
  private readonly i18n = inject(RssI18nTranslateService);
  private keyboardMode = false;

  protected onKeydown(event: KeyboardEvent): void {
    this.keyboardMode = event.key === 'Tab';
  }

  protected onMouseDown(): void {
    this.keyboardMode = false;
  }

  protected onFocusIn(event: FocusEvent): void {
    if (!this.keyboardMode || !this.prefs.voiceAnnouncements()) {
      return;
    }

    const target = event.target;
    if (!(target instanceof HTMLElement)) {
      return;
    }

    const description = this.describeElement(target);
    if (description) {
      const speechLang = this.i18n.lang() === 'pt' ? 'pt-BR' : 'en-US';
      this.tts.speak(description, this.prefs.ttsRate(), null, speechLang);
    }
  }

  private describeElement(el: HTMLElement): string {
    const ariaLabel = (el.getAttribute('aria-label') ?? '').trim();
    const label = ariaLabel || el.textContent.trim();
    if (!label) {
      return '';
    }

    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role') ?? tag;
    const roleName =
      role === 'button' || tag === 'button'
        ? this.i18n.t('focusRoleButton')
        : role === 'link' || tag === 'a'
          ? this.i18n.t('focusRoleLink')
          : '';

    const pressed = el.getAttribute('aria-pressed');
    const state =
      pressed === 'true'
        ? this.i18n.t('focusStateOn')
        : pressed === 'false'
          ? this.i18n.t('focusStateOff')
          : '';

    return [label, roleName, state].filter(Boolean).join(', ');
  }
}
