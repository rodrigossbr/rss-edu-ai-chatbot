import { Directive, inject } from '@angular/core';
import { I18nService } from '../../../core/i18n/i18n.service';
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
  private readonly i18n = inject(I18nService);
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
      this.tts.speak(description, this.prefs.ttsRate(), null, this.i18n.speechLang());
    }
  }

  private describeElement(el: HTMLElement): string {
    const ariaLabel = (el.getAttribute('aria-label') ?? '').trim();
    const label = ariaLabel || el.textContent.trim();
    if (!label) {
      return '';
    }

    const dict = this.i18n.t();
    const tag = el.tagName.toLowerCase();
    const role = el.getAttribute('role') ?? tag;
    const roleName =
      role === 'button' || tag === 'button'
        ? dict.focusRoleButton
        : role === 'link' || tag === 'a'
          ? dict.focusRoleLink
          : '';

    const pressed = el.getAttribute('aria-pressed');
    const state =
      pressed === 'true'
        ? dict.focusStateOn
        : pressed === 'false'
          ? dict.focusStateOff
          : '';

    return [label, roleName, state].filter(Boolean).join(', ');
  }
}
