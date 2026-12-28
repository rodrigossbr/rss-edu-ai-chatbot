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

  public init(): void {
    if (!this.isBrowser) {
      return;
    }

    const win = window as WindowWithVLibras;
    if (win.__rssVlibrasInitialized) {
      this.initialized.set(true);
      return;
    }

    if (win.VLibras) {
      new win.VLibras.Widget({
        rootPath: 'https://vlibras.gov.br/app/',
        personalization: 'https://vlibras.gov.br/config/configs.json',
        opacity: 0.85,
        position: 'R',
        avatar: 'hosana',
      });
      win.__rssVlibrasInitialized = true;
      this.initialized.set(true);
    }
  }

  public translateElement(element: HTMLElement | null, plainText: string): void {
    if (!this.isBrowser) {
      return;
    }

    this.init();
    this.lastTranslatedText.set(plainText);

    const accessBtn = document.querySelector<HTMLElement>('[vw-access-button]');
    const wrapper = document.querySelector<HTMLElement>('[vw-plugin-wrapper]');
    if (accessBtn && !wrapper?.classList.contains('active')) {
      accessBtn.click();
    }

    if (element) {
      element.click();
    }
  }
}
