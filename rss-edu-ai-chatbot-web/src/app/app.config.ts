import { provideHttpClient } from '@angular/common/http';
import {
  ApplicationConfig,
  inject,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideRssI18nTranslate, RssI18nTranslateService } from '@rssbr/i18n-translate';
import { provideStateStoreConfig } from '@rssbr/state-store';
import { routes } from './app.routes';
import { EDU_CHATBOT_I18N_CONFIG } from './core/i18n/edu-chatbot-i18n.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    provideStateStoreConfig({
      storage: 'local',
      syncTabs: true,
    }),
    provideRssI18nTranslate(EDU_CHATBOT_I18N_CONFIG),
    provideAppInitializer(() => inject(RssI18nTranslateService).init()),
  ],
};
