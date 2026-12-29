import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject } from '@angular/core';
import { StateStoreService } from '@rssbr/state-store';
import { AppLang, EDU_CHATBOT_DICTIONARY, EduChatbotDictionary } from './i18n.dictionary';

export interface EduI18nState {
  readonly lang: AppLang;
}

function parseLangParam(raw: string | null): AppLang | null {
  if (!raw) {
    return null;
  }
  const normalized = raw.trim().toLowerCase();
  if (normalized === 'pt' || normalized.startsWith('pt-') || normalized.startsWith('pt_')) {
    return 'pt';
  }
  if (normalized === 'en' || normalized.startsWith('en-') || normalized.startsWith('en_')) {
    return 'en';
  }
  return null;
}

function detectUrlLang(doc: Document): AppLang | null {
  const search = doc.defaultView?.location.search ?? '';
  if (!search) {
    return null;
  }
  return parseLangParam(new URLSearchParams(search).get('lang'));
}

function detectBrowserLang(): AppLang {
  if (typeof navigator === 'undefined') {
    return 'pt';
  }
  const browserLang = (navigator.language || '').toLowerCase();
  return browserLang.startsWith('pt') ? 'pt' : 'en';
}

@Injectable({ providedIn: 'root' })
export class I18nService extends StateStoreService<EduI18nState> {
  public readonly lang = computed<AppLang>(() => this.state().lang);
  public readonly isPt = computed<boolean>(() => this.lang() === 'pt');
  public readonly speechLang = computed<'pt-BR' | 'en-US'>(() =>
    this.isPt() ? 'pt-BR' : 'en-US',
  );
  public readonly t = computed<EduChatbotDictionary>(() => EDU_CHATBOT_DICTIONARY[this.lang()]);

  private readonly document = inject(DOCUMENT);

  public constructor() {
    super('rss-edu-ai-chatbot', 'lang', {
      storage: 'local',
      ttlMs: null,
      syncTabs: true,
    });

    const urlLang = detectUrlLang(this.document);
    if (urlLang !== null && urlLang !== this.state().lang) {
      this.updatePartialState({ lang: urlLang });
    }

    effect(() => {
      this.document.documentElement.lang = this.isPt() ? 'pt-BR' : 'en';
    });
  }

  public override initialState(): EduI18nState {
    return { lang: detectBrowserLang() };
  }

  public setLang(lang: AppLang): void {
    this.updatePartialState({ lang });
    this.syncUrlLangParam(lang);
  }

  public toggleLang(): void {
    this.setLang(this.isPt() ? 'en' : 'pt');
  }

  private syncUrlLangParam(lang: AppLang): void {
    const win = this.document.defaultView;
    if (!win) {
      return;
    }
    const url = new URL(win.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', lang);
      win.history.replaceState(win.history.state, '', url.toString());
    }
  }
}
