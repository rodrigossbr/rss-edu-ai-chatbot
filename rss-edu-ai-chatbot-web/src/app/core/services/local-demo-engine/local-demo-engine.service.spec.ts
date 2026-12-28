import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { LocalDemoEngineService } from './local-demo-engine.service';

describe('LocalDemoEngineService', () => {
  it('increments session ids and resolves greetings, capabilities, institutional, academic, and generative flows', () => {
    const engine = TestBed.inject(LocalDemoEngineService);
    const s1 = engine.nextSessionId();
    const s2 = engine.nextSessionId();
    expect(s2).toBe(s1 + 1);

    expect(engine.ask({ text: 'Olá', session_id: s1, simplify: false, last_messages: [] }).intent).toBe('saudacao');
    expect(
      engine.ask({ text: 'O que você pode fazer?', session_id: s1, simplify: false, last_messages: [] }).intent,
    ).toBe('explicar_funcionalidades');

    const libSl = engine.ask({
      text: 'Horários da biblioteca em São Leopoldo',
      session_id: s1,
      simplify: false,
      last_messages: [],
    });
    expect(libSl.source_type).toBe('institutional');
    expect(libSl.ai_generated).toBe(false);
    expect(libSl.answer).toContain('São Leopoldo');

    const libFaq = engine.ask({
      text: 'FAQ da biblioteca em Porto Alegre',
      session_id: s1,
      simplify: false,
      last_messages: [],
    });
    expect(libFaq.answer).toContain('Braille');

    const nai = engine.ask({
      text: 'Contato do NAI em Porto Alegre',
      session_id: s1,
      simplify: false,
      last_messages: [],
    });
    expect(nai.answer).toContain('nai.poa');

    expect(
      engine.ask({ text: 'Secretaria matrícula', session_id: s1, simplify: false, last_messages: [] }).answer,
    ).toContain('Secretaria Acadêmica');

    expect(
      engine.ask({ text: 'Quais setores em São Leopoldo?', session_id: s1, simplify: false, last_messages: [] })
        .answer,
    ).toContain('Setores institucionais');

    expect(
      engine.ask({ text: 'Explique escala cartográfica', session_id: s1, simplify: false, last_messages: [] }).intent,
    ).toBe('aprofundar_topico');
    expect(
      engine.ask({ text: 'Quais são os princípios WCAG?', session_id: s1, simplify: false, last_messages: [] }).answer,
    ).toContain('POUR');
    expect(
      engine.ask({ text: 'Como funciona fotossíntese?', session_id: s1, simplify: false, last_messages: [] }).answer,
    ).toContain('Ciclo de Calvin');
    expect(
      engine.ask({ text: 'Conteúdos de Geografia', session_id: s1, simplify: false, last_messages: [] }).intent,
    ).toBe('buscar_conteudo_disciplina');
    expect(
      engine.ask({ text: 'Me indique vídeos legendados', session_id: s1, simplify: false, last_messages: [] }).intent,
    ).toBe('buscar_video_educacional');

    const gen = engine.ask({
      text: 'Como organizar minha rotina de estudos?',
      session_id: s1,
      simplify: false,
      last_messages: [],
    });
    expect(gen.ai_generated).toBe(true);
    expect(gen.intent).toBe('generativo');
  });

  it('handles direct simplification and consumes negative feedback for adaptive recovery', () => {
    const engine = TestBed.inject(LocalDemoEngineService);
    const sid = engine.nextSessionId();

    const simpLib = engine.ask({ text: 'horários da biblioteca em São Leopoldo', session_id: sid, simplify: true, last_messages: [] });
    expect(simpLib.simplified).toBe(true);
    expect(simpLib.ai_generated).toBe(false);
    expect(simpLib.answer).toContain('São Leopoldo');

    const simpNai = engine.ask({ text: 'NAI acessibilidade', session_id: sid, simplify: true, last_messages: [] });
    expect(simpNai.answer).toContain('NAI');

    const simpSec = engine.ask({ text: 'secretaria matrícula', session_id: sid, simplify: true, last_messages: [] });
    expect(simpSec.simplified).toBe(true);
    expect(simpSec.ai_generated).toBe(false);
    expect(simpSec.answer).toContain('Secretaria Acadêmica');

    const simpPhoto = engine.ask({ text: 'fotossíntese', session_id: sid, simplify: true, last_messages: [] });
    expect(simpPhoto.simplified).toBe(true);
    expect(simpPhoto.ai_generated).toBe(false);
    expect(simpPhoto.answer).toContain('Fotossíntese');

    const simpTopic = engine.ask({ text: 'escala cartográfica', session_id: sid, simplify: true, last_messages: [] });
    expect(simpTopic.simplified).toBe(true);
    expect(simpTopic.ai_generated).toBe(false);

    const simpWcag = engine.ask({ text: 'wcag', session_id: sid, simplify: true, last_messages: [] });
    expect(simpWcag.answer).toContain('WCAG');

    const simpGen = engine.ask({ text: 'física quântica', session_id: sid, simplify: true, last_messages: [] });
    expect(simpGen.ai_generated).toBe(true);
    expect(simpGen.simplified).toBe(true);

    engine.recordFeedback({
      session_id: sid,
      user_question: 'escala',
      bot_answer: 'resposta',
      helpful: false,
      detected_intent: 'aprofundar_topico',
    });

    const recovered = engine.ask({ text: 'Ainda não entendi', session_id: sid, simplify: false, last_messages: [] });
    expect(recovered.intent).toBe('feedback_recovery');
    expect(recovered.recovery_applied).toBe(true);

    // Second question does not re-trigger consumed feedback
    const normalAfter = engine.ask({ text: 'Olá', session_id: sid, simplify: false, last_messages: [] });
    expect(normalAfter.intent).toBe('saudacao');

    // Null session id bypasses negative feedback lookup
    expect(engine.ask({ text: 'Olá', session_id: null, simplify: false, last_messages: [] }).intent).toBe('saudacao');
  });
});
