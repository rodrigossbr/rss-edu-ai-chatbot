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

  it('initializes VLibras widget once, opens panel, and dispatches click to translate element', async () => {
    vi.useFakeTimers();
    const widgetSpy = vi.fn();
    (window as unknown as Record<string, unknown>)['VLibras'] = {
      Widget: widgetSpy,
    };

    const accessBtn = document.createElement('div');
    accessBtn.setAttribute('vw-access-button', '');
    const accessClick = vi.spyOn(accessBtn, 'click');
    document.body.appendChild(accessBtn);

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
    expect(accessClick).toHaveBeenCalledTimes(1);

    const translatePromise = service.translateElement(targetEl, 'Olá em Libras');
    await vi.advanceTimersByTimeAsync(500);
    await translatePromise;

    expect(service.lastTranslatedText()).toBe('Olá em Libras');
    expect(dispatchSpy).toHaveBeenCalled();
  });

  it('dynamically injects script when VLibras global is absent and stays safe on server', async () => {
    const serviceNoGlobal = TestBed.inject(VlibrasService);
    const initPromise = serviceNoGlobal.init();
    const injected = document.querySelector<HTMLScriptElement>('script[src*="vlibras-plugin.js"]');
    expect(injected).not.toBeNull();
    injected?.dispatchEvent(new Event('error'));
    await initPromise;
    expect(serviceNoGlobal.initialized()).toBe(false);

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
