import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VlibrasService } from './vlibras.service';

describe('VlibrasService', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['VLibras'];
    delete (window as unknown as Record<string, unknown>)['VLibrasWidget'];
    delete (window as unknown as Record<string, unknown>)['__rssVlibrasInitialized'];
    document.body.innerHTML = '';
    document.head.innerHTML = '';
    vi.useRealTimers();
  });

  it('opens VLibras v7 via window.VLibrasWidget.open(), waits for player ready, and clicks target element', async () => {
    vi.useFakeTimers();
    const widgetSpy = vi.fn();
    const openSpy = vi.fn(() => {
      const root = document.createElement('div');
      root.id = 'vlibras-app-root';
      root.dataset['active'] = 'true';
      root.dataset['status'] = 'idle';
      document.body.appendChild(root);
    });

    (window as unknown as Record<string, unknown>)['VLibras'] = { Widget: widgetSpy };
    (window as unknown as Record<string, unknown>)['VLibrasWidget'] = { open: openSpy };

    const targetEl = document.createElement('p');
    const dispatchSpy = vi.spyOn(targetEl, 'dispatchEvent');
    document.body.appendChild(targetEl);

    const service = TestBed.inject(VlibrasService);
    await service.init();
    expect(service.initialized()).toBe(true);
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    // Second init reuses flag
    await service.init();
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    const translatePromise = service.translateElement(targetEl, 'Olá em Libras');
    await vi.advanceTimersByTimeAsync(250);
    await translatePromise;

    expect(openSpy).toHaveBeenCalledTimes(1);
    expect(service.lastTranslatedText()).toBe('Olá em Libras');
    expect(dispatchSpy).toHaveBeenCalled();

    // When already open, openWidget and translateElement do not re-trigger open
    openSpy.mockClear();
    await service.openWidget();
    await service.translateElement(targetEl, 'Já aberto');
    expect(openSpy).not.toHaveBeenCalled();
  });

  it('falls back to initBtn, Shadow DOM #vlibras-button, legacy [vw-access-button], and stays safe on SSR', async () => {
    // 1. initBtn fallback
    const initBtn = document.createElement('button');
    const initBtnClick = vi.spyOn(initBtn, 'click');
    (window as unknown as Record<string, unknown>)['__rssVlibrasInitialized'] = true;
    (window as unknown as Record<string, unknown>)['VLibrasWidget'] = { initBtn };

    const service = TestBed.inject(VlibrasService);
    await service.openWidget();
    expect(initBtnClick).toHaveBeenCalledTimes(1);

    // 2. Shadow DOM fallback
    delete (window as unknown as Record<string, unknown>)['VLibrasWidget'];
    const wrapper = document.createElement('div');
    wrapper.id = 'vlibras-access-wrapper';
    const shadow = wrapper.attachShadow({ mode: 'open' });
    const shadowBtn = document.createElement('button');
    shadowBtn.id = 'vlibras-button';
    const shadowClick = vi.spyOn(shadowBtn, 'click');
    shadow.appendChild(shadowBtn);
    document.body.appendChild(wrapper);

    await service.openWidget();
    expect(shadowClick).toHaveBeenCalledTimes(1);
    wrapper.remove();

    // 3. Legacy [vw-access-button] + script injection fallback
    delete (window as unknown as Record<string, unknown>)['__rssVlibrasInitialized'];
    const legacyBtn = document.createElement('div');
    legacyBtn.setAttribute('vw-access-button', '');
    const legacyClick = vi.spyOn(legacyBtn, 'click');
    document.body.appendChild(legacyBtn);

    const initPromise = service.init();
    const injected = document.querySelector<HTMLScriptElement>('script[src*="vlibras-plugin.js"]');
    expect(injected).not.toBeNull();
    injected?.dispatchEvent(new Event('error'));
    await initPromise;

    await service.openWidget();
    expect(legacyClick).toHaveBeenCalledTimes(1);

    // 4. Server platform safety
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
