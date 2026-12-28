import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VlibrasService } from './vlibras.service';

describe('VlibrasService', () => {
  afterEach(() => {
    delete (window as unknown as Record<string, unknown>)['VLibras'];
    delete (window as unknown as Record<string, unknown>)['__rssVlibrasInitialized'];
    document.body.innerHTML = '';
  });

  it('initializes VLibras widget once and translates target element', () => {
    const widgetSpy = vi.fn();
    (window as unknown as Record<string, unknown>)['VLibras'] = {
      Widget: widgetSpy,
    };

    const accessBtn = document.createElement('div');
    accessBtn.setAttribute('vw-access-button', '');
    const accessClick = vi.spyOn(accessBtn, 'click');
    document.body.appendChild(accessBtn);

    const targetEl = document.createElement('p');
    const targetClick = vi.spyOn(targetEl, 'click');
    document.body.appendChild(targetEl);

    const service = TestBed.inject(VlibrasService);
    service.init();
    expect(service.initialized()).toBe(true);
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    // Second init reuses flag without constructing widget twice
    service.init();
    expect(widgetSpy).toHaveBeenCalledTimes(1);

    service.translateElement(targetEl, 'Olá em Libras');
    expect(service.lastTranslatedText()).toBe('Olá em Libras');
    expect(accessClick).toHaveBeenCalledTimes(1);
    expect(targetClick).toHaveBeenCalledTimes(1);
  });

  it('is safe when running on server platform or without VLibras global', () => {
    const serviceNoGlobal = TestBed.inject(VlibrasService);
    serviceNoGlobal.init();
    expect(serviceNoGlobal.initialized()).toBe(false);
    serviceNoGlobal.translateElement(null, 'Sem elemento');
    expect(serviceNoGlobal.lastTranslatedText()).toBe('Sem elemento');

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });
    const serverService = TestBed.inject(VlibrasService);
    serverService.init();
    serverService.translateElement(null, 'SSR');
    expect(serverService.lastTranslatedText()).toBeNull();
  });
});
