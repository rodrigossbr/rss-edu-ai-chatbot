import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VlibrasService } from './vlibras.service';

describe('VlibrasService', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['VLibras'];
    delete (window as unknown as Record<string, unknown>)['__rssVlibrasInitialized'];
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    vi.useRealTimers();
  });

  it('opens VLibras v7 via #vlibras-button and dispatches click to translate element', async () => {
    vi.useFakeTimers();
    const widgetSpy = vi.fn();
    (window as unknown as Record<string, unknown>)['VLibras'] = {
      Widget: widgetSpy,
    };

    const v7Btn = document.createElement('button');
    v7Btn.id = 'vlibras-button';
    const v7Click = vi.spyOn(v7Btn, 'click');
    document.body.appendChild(v7Btn);

    const targetEl = document.createElement('p');
    const dispatchSpy = vi.spyOn(targetEl, 'dispatchEvent');
    document.body.appendChild(targetEl);

    const service = TestBed.inject(VlibrasService);
    await service.init();
    expect(service.initialized()).toBe(true);
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    // Second init reuses flag without constructing widget twice
    await service.init();
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    await service.openWidget();
    expect(v7Click).toHaveBeenCalledTimes(1);

    const translatePromise = service.translateElement(targetEl, 'Olá em Libras');
    await vi.advanceTimersByTimeAsync(700);
    await translatePromise;

    expect(service.lastTranslatedText()).toBe('Olá em Libras');
    expect(dispatchSpy).toHaveBeenCalled();

    // When VLibras v7 root is already open, does not click access button again
    const v7Root = document.createElement('div');
    v7Root.id = 'vlibras-app-root';
    v7Root.setAttribute('data-active', 'true');
    document.body.appendChild(v7Root);

    v7Click.mockClear();
    await service.openWidget();
    await service.translateElement(targetEl, 'Já aberto');
    expect(v7Click).not.toHaveBeenCalled();
  });

  it('supports legacy [vw-access-button], script injection fallback, and SSR safety', async () => {
    const legacyBtn = document.createElement('div');
    legacyBtn.setAttribute('vw-access-button', '');
    const legacyClick = vi.spyOn(legacyBtn, 'click');
    document.body.appendChild(legacyBtn);

    const serviceNoGlobal = TestBed.inject(VlibrasService);
    const initPromise = serviceNoGlobal.init();
    const injected = document.querySelector<HTMLScriptElement>('script[src*="vlibras-plugin.js"]');
    expect(injected).not.toBeNull();
    injected?.dispatchEvent(new Event('error'));
    await initPromise;
    expect(serviceNoGlobal.initialized()).toBe(false);

    await serviceNoGlobal.openWidget();
    expect(legacyClick).toHaveBeenCalledTimes(1);

    await serviceNoGlobal.translateElement(null, 'Sem elemento');
    expect(serviceNoGlobal.lastTranslatedText()).toBe('Sem elemento');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const serverService = TestBed.inject(VlibrasService);
    await serverService.init();
    await serverService.openWidget();
    await serverService.translateElement(null, 'SSR');
    expect(serverService.lastTranslatedText()).toBeNull();
  });
});
