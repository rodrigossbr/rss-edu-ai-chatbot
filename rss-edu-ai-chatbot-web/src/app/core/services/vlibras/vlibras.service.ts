import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

interface VLibrasNamespace {
  Widget: new (config: string | Record<string, unknown>) => unknown;
}

interface WindowWithVLibras extends Window {
  VLibras?: VLibrasNamespace;
  __rssVlibrasInitialized?: boolean;
}

@Injectable({ providedIn: 'root' })
export class VlibrasService {
  public readonly initialized = signal<boolean>(false);
  public readonly lastTranslatedText = signal<string | null>(null);

  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private loadingPromise: Promise<void> | null = null;

  public async init(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }

    const win = window as WindowWithVLibras;
    if (win.__rssVlibrasInitialized) {
      this.initialized.set(true);
      return;
    }

    if (!win.VLibras) {
      await this.ensureScriptLoaded();
    }

    if (win.VLibras) {
      new win.VLibras.Widget('https://vlibras.gov.br/app');
      win.__rssVlibrasInitialized = true;
      this.initialized.set(true);
    }
  }

  public async openWidget(): Promise<void> {
    if (!this.isBrowser) {
      return;
    }
    await this.init();
    const accessBtn = document.querySelector<HTMLElement>('[vw-access-button]');
    const wrapper = document.querySelector<HTMLElement>('[vw-plugin-wrapper]');
    if (accessBtn && !wrapper?.classList.contains('active')) {
      accessBtn.click();
    }
  }

  public async translateElement(element: HTMLElement | null, plainText: string): Promise<void> {
    if (!this.isBrowser) {
      return;
    }

    await this.init();
    this.lastTranslatedText.set(plainText);

    const accessBtn = document.querySelector<HTMLElement>('[vw-access-button]');
    const wrapper = document.querySelector<HTMLElement>('[vw-plugin-wrapper]');
    const wasClosed = !wrapper?.classList.contains('active');

    if (accessBtn && wasClosed) {
      accessBtn.click();
    }

    if (element) {
      if (wasClosed) {
        await this.delay(450);
      }
      element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  }

  private ensureScriptLoaded(): Promise<void> {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="vlibras-plugin.js"]',
    );
    if (existing) {
      return Promise.resolve();
    }

    this.loadingPromise ??= new Promise<void>((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://vlibras.gov.br/app/vlibras-plugin.js';
      script.async = true;
      script.onload = () => {
        resolve();
      };
      script.onerror = () => {
        resolve();
      };
      document.body.appendChild(script);
    });

    return this.loadingPromise;
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, ms);
    });
  }
}
