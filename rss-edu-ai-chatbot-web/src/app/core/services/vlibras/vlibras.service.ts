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
  public readonly loading = signal<boolean>(false);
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

    const needsOpen = !this.isWidgetOpen();
    if (needsOpen) {
      this.triggerOpen();
    }

    if (!this.isPlayerReady()) {
      this.loading.set(true);
      try {
        await this.waitUntilReady(25000);
      } finally {
        this.loading.set(false);
      }
    }

    this.dispatchTranslationClick(element, plainText);
  }

  private dispatchTranslationClick(element: HTMLElement | null, plainText: string): void {
    if (element && this.hasDirectTextNode(element)) {
      element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      return;
    }

    const cleanText = plainText
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/[*_`#>]/g, '')
      .trim();
    if (!cleanText) {
      return;
    }

    const temp = document.createElement('span');
    temp.textContent = cleanText;
    temp.style.position = 'fixed';
    temp.style.left = '-9999px';
    document.body.appendChild(temp);
    temp.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    temp.remove();
  }

  private hasDirectTextNode(element: HTMLElement): boolean {
    return Array.from(element.childNodes).some(
      (node) => node.nodeType === Node.TEXT_NODE && Boolean(node.textContent?.trim()),
    );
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
    if (document.getElementById('@text-capture.style')) {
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
        // Give VLibras one brief frame after injecting @text-capture.style to attach its body listener
        await this.delay(150);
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
