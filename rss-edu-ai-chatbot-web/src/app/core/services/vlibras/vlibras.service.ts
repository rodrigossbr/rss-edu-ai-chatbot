import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

interface VLibrasNamespace {
  Widget: new (config: string | Record<string, unknown>) => unknown;
}

interface VLibrasWidgetRuntime {
  open?: () => void;
  initBtn?: HTMLElement | null;
}

interface WindowWithVLibras extends Window {
  VLibras?: VLibrasNamespace;
  VLibrasWidget?: VLibrasWidgetRuntime;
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
    if (!this.isWidgetOpen()) {
      this.triggerOpen();
    }
  }

  public async translateElement(element: HTMLElement | null, plainText: string): Promise<void> {
    if (!this.isBrowser) {
      return;
    }

    await this.init();
    this.lastTranslatedText.set(plainText);

    const wasClosed = !this.isWidgetOpen();
    if (wasClosed) {
      this.triggerOpen();
    }

    if (element) {
      if (wasClosed) {
        await this.waitUntilReady(12000);
      }
      element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    }
  }

  private triggerOpen(): void {
    const win = window as WindowWithVLibras;
    if (typeof win.VLibrasWidget?.open === 'function') {
      win.VLibrasWidget.open();
      return;
    }

    if (win.VLibrasWidget?.initBtn) {
      win.VLibrasWidget.initBtn.click();
      return;
    }

    const shadowBtn = document
      .getElementById('vlibras-access-wrapper')
      ?.shadowRoot?.querySelector<HTMLElement>('#vlibras-button');
    if (shadowBtn) {
      shadowBtn.click();
      return;
    }

    document.querySelector<HTMLElement>('[vw-access-button]')?.click();
  }

  private isWidgetOpen(): boolean {
    const v7Root = document.querySelector<HTMLElement>('#vlibras-app-root[data-active="true"]');
    if (v7Root) {
      return true;
    }
    const legacyWrapper = document.querySelector<HTMLElement>('[vw-plugin-wrapper]');
    return legacyWrapper?.classList.contains('active') ?? false;
  }

  private isPlayerReady(): boolean {
    const v7Root = document.querySelector<HTMLElement>('#vlibras-app-root[data-active="true"]');
    const status = v7Root?.dataset['status'];
    if (status === 'idle' || status === 'playing') {
      return true;
    }
    const legacyWrapper = document.querySelector<HTMLElement>('[vw-plugin-wrapper]');
    return legacyWrapper?.classList.contains('active') ?? false;
  }

  private async waitUntilReady(maxWaitMs: number): Promise<void> {
    const stepMs = 200;
    let elapsed = 0;
    while (elapsed < maxWaitMs) {
      if (this.isPlayerReady()) {
        return;
      }
      await this.delay(stepMs);
      elapsed += stepMs;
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
