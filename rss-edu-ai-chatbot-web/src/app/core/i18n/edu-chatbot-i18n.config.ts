import { isDevMode } from '@angular/core';
import { RssI18nTranslateConfig } from '@rssbr/i18n-translate';
import EduChatbotEnDictionary from './en.i18n';
import EduChatbotPtDictionary from './pt.i18n';

export const EDU_CHATBOT_I18N_CONFIG: Partial<RssI18nTranslateConfig> = {
  defaultLang: 'pt',
  fallbackLang: 'en',
  supportedLangs: ['pt', 'en'],
  storage: 'local',
  storageKey: 'rss-edu-ai-chatbot:lang',
  syncTabs: true,
  urlParam: 'lang',
  detectBrowserLang: true,
  updateDocumentLang: true,
  htmlLangMap: { pt: 'pt-BR', en: 'en' },
  integrityCheck: isDevMode() ? 'error' : 'warn',
  dictionaries: {
    pt: EduChatbotPtDictionary,
    en: EduChatbotEnDictionary,
  },
};
