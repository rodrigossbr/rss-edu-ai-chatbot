import { Injectable } from '@angular/core';
import {
  AskRequestPayload,
  AskResponsePayload,
  FeedbackRequestPayload,
} from '../../models/chat.models';

interface DemoFeedbackRecord {
  readonly sessionId: number | null;
  readonly userQuestion: string;
  readonly detectedIntent: string | null;
  readonly helpful: boolean;
  consumed: boolean;
}

@Injectable({ providedIn: 'root' })
export class LocalDemoEngineService {
  private sessionCounter = 1;
  private readonly feedbacks: DemoFeedbackRecord[] = [];

  public nextSessionId(): number {
    const id = this.sessionCounter;
    this.sessionCounter += 1;
    return id;
  }

  public recordFeedback(payload: FeedbackRequestPayload): void {
    this.feedbacks.push({
      sessionId: payload.session_id,
      userQuestion: payload.user_question,
      detectedIntent: payload.detected_intent,
      helpful: payload.helpful,
      consumed: false,
    });
  }

  public ask(payload: AskRequestPayload): AskResponsePayload {
    const text = payload.text.trim();
    const norm = this.normalize(text);

    // 1. Direct simplification mode (preserves real institutional & academic facts)
    if (payload.simplify) {
      const simplifiedInstitutional = this.resolveSimplifiedTopic(norm);
      if (simplifiedInstitutional) {
        return {
          answer: simplifiedInstitutional,
          intent: 'institucional_simplificado',
          source_type: 'institutional',
          ai_generated: false,
          simplified: true,
          recovery_applied: false,
        };
      }

      const inst = this.resolveInstitutional(norm);
      if (inst) {
        return {
          answer: this.shortenText(inst),
          intent: 'institucional_simplificado',
          source_type: 'institutional',
          ai_generated: false,
          simplified: true,
          recovery_applied: false,
        };
      }

      const acad = this.resolveAcademic(norm);
      if (acad) {
        return {
          answer: this.shortenText(acad.answer),
          intent: `${acad.intent}_simplificado`,
          source_type: 'institutional',
          ai_generated: false,
          simplified: true,
          recovery_applied: false,
        };
      }

      return {
        answer:
          `✨ **Versão Simplificada:**\n` +
          `1. Em resumo sobre *"${text.slice(0, 90)}"*: foque na ideia principal com palavras simples.\n` +
          `2. Quebre o conceito em 3 passos curtos e associe com um exemplo do seu dia a dia.\n` +
          `3. Se quiser, clique em **Ouvir** ou **Ver em Libras** para revisar no formato mais confortável.`,
        intent: 'generativo_simplificado',
        source_type: 'generative',
        ai_generated: true,
        simplified: true,
        recovery_applied: false,
      };
    }

    // 2. Pending negative feedback interception (adaptive recovery)
    const pendingNegative = this.findUnconsumedNegative(payload.session_id);
    if (pendingNegative) {
      pendingNegative.consumed = true;
      return {
        answer:
          `🔄 **Vamos tentar de uma forma mais simples!**\n\n` +
          `Percebi que a resposta anterior não ajudou totalmente. Sobre *"${text}"*:\n` +
          `1. **Ideia central:** priorize um passo por vez, sem jargões técnicos.\n` +
          `2. **Exemplo prático:** se você busca informações oficiais, informe o setor e o campus (ex.: *horários da biblioteca em São Leopoldo* ou *contatos do NAI em Porto Alegre*).\n` +
          `3. **Acessibilidade:** ative o **Texto Simplificado**, **Leitura por Voz** ou **VLibras** na barra superior.\n\n` +
          `Essa nova explicação ficou mais clara?`,
        intent: 'feedback_recovery',
        source_type: 'generative',
        ai_generated: true,
        simplified: true,
        recovery_applied: true,
      };
    }

    // 3. Greeting & onboarding
    if (['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'hello'].includes(norm)) {
      return {
        answer:
          'Olá! Eu sou o **ED**, seu assistente educacional inclusivo. Posso informar horários, contatos e FAQs dos campi (incluindo o **Núcleo de Acessibilidade — NAI**), explicar conteúdos de disciplinas ou simplificar respostas para leitura por voz (TTS) e **Libras**. Como posso ajudar hoje?',
        intent: 'saudacao',
        source_type: 'system',
        ai_generated: false,
        simplified: false,
        recovery_applied: false,
      };
    }

    if (
      norm.includes('o que voce pode fazer') ||
      norm.includes('o que voce faz') ||
      norm.includes('o que vc pode fazer') ||
      norm.includes('o que vc faz') ||
      norm.includes('como voce funciona') ||
      norm.includes('como vc funciona') ||
      norm.includes('funcionalidades') ||
      norm.includes('ajuda')
    ) {
      return {
        answer:
          'Eu sou o **ED**, assistente educacional inclusivo com IA!\n\n' +
          '• **Dados institucionais verificados:** horários, contatos, FAQs e apoio do Núcleo de Acessibilidade (NAI) em São Leopoldo e Porto Alegre.\n' +
          '• **Disciplinas e aprofundamento:** Geografia, Matemática, Ciência da Computação (WCAG/Algoritmos), Ciências, História e Português.\n' +
          '• **Vídeos educativos legendados** organizados por tema.\n' +
          '• **Acessibilidade nativa:** voz (STT/TTS), tradução em Libras (VLibras), alto contraste WCAG AAA e simplificação de texto.',
        intent: 'explicar_funcionalidades',
        source_type: 'system',
        ai_generated: false,
        simplified: false,
        recovery_applied: false,
      };
    }

    // 4. Institutional structured answers
    const institutional = this.resolveInstitutional(norm);
    if (institutional) {
      return {
        answer: institutional,
        intent: 'consultar_informacao_institucional',
        source_type: 'institutional',
        ai_generated: false,
        simplified: false,
        recovery_applied: false,
      };
    }

    // 5. Academic deep dives & disciplines
    const academic = this.resolveAcademic(norm);
    if (academic) {
      return {
        answer: academic.answer,
        intent: academic.intent,
        source_type: 'institutional',
        ai_generated: false,
        simplified: false,
        recovery_applied: false,
      };
    }

    // 6. Generative fallback (with explicit AI transparency badge)
    return {
      answer:
        `Ótima pergunta sobre **${text}**!\n\n` +
        'Para organizar bem o aprendizado:\n' +
        '1. **Comece pelo objetivo:** defina uma pergunta central que você quer responder hoje.\n' +
        '2. **Use múltiplos canais:** combine leitura curta, síntese de voz (TTS) e revisão visual ou em Libras.\n' +
        '3. **Valide na prática:** explique o conceito com suas próprias palavras em 3 frases curtas.\n\n' +
        '*(No modo conectado ao backend Cloud Run + Gemini 3.5 Flash Lite, esta resposta é gerada dinamicamente pelo modelo generativo.)*',
      intent: 'generativo',
      source_type: 'generative',
      ai_generated: true,
      simplified: false,
      recovery_applied: false,
    };
  }

  private findUnconsumedNegative(sessionId: number | null): DemoFeedbackRecord | undefined {
    if (sessionId === null) {
      return undefined;
    }
    for (let i = this.feedbacks.length - 1; i >= 0; i -= 1) {
      const fb = this.feedbacks[i];
      if (fb.sessionId === sessionId && !fb.helpful && !fb.consumed) {
        return fb;
      }
    }
    return undefined;
  }

  private resolveInstitutional(norm: string): string | null {
    const isPoa = norm.includes('porto alegre') || norm.includes('poa');
    const isSl = norm.includes('sao leopoldo') || norm.includes('leopoldo');

    if (norm.includes('biblioteca') || norm.includes('braille') || norm.includes('livro')) {
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      if (norm.includes('faq') || norm.includes('perguntas')) {
        return (
          `❓ **FAQ — Biblioteca (${campus})**\n\n` +
          '1. **Como solicitar livro em Braille, áudio DAISY ou PDF acessível?**\n' +
          '   → Envie o título e a disciplina ao setor de acessibilidade da biblioteca com 5 dias úteis de antecedência (serviço gratuito).\n\n' +
          '2. **Posso reservar cabine silenciosa para usar leitor de tela?**\n' +
          '   → Sim! Há cabines prioritárias equipadas com NVDA e fones de ouvido.'
        );
      }
      return (
        `🏛️ **Biblioteca Central — ${campus}**\n\n` +
        'Empréstimo de obras físicas e digitais, cabines de estudo e setor de acessibilidade informacional.\n\n' +
        `🕒 **Horários:** Seg–Sex ${isPoa ? '08:00 às 21:30' : '08:00 às 22:00'}; Sáb ${isPoa ? '09:00 às 13:00' : '08:30 às 17:00'}; Dom Fechado.\n\n` +
        '**Recursos de Acessibilidade:**\n' +
        '• Piso tátil direcional e elevadores com sinalização em Braille.\n' +
        '• Estações com leitor de tela NVDA e lupas eletrônicas.\n' +
        '• Acervo acessível em Braille e áudio DAISY sob demanda.'
      );
    }

    if (
      norm.includes('acessibilidade') ||
      norm.includes('nai') ||
      norm.includes('interprete') ||
      norm.includes('libras')
    ) {
      if (norm.includes('wcag')) {
        return null;
      }
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      return (
        `🏛️ **Núcleo de Acessibilidade e Inclusão (NAI) — ${campus}**\n\n` +
        'Apoio pedagógico, intérpretes de Libras, provas adaptadas, audiodescrição e empréstimo de tecnologia assistiva.\n\n' +
        `🕒 **Horários:** Seg–Sex ${isPoa ? '09:00 às 20:00' : '08:00 às 21:00'}.\n` +
        `• **E-mail:** ${isPoa ? 'nai.poa' : 'nai'}@universidade-modelo.edu.br\n` +
        `• **Telefone / Vídeo Libras:** (51) 3591-1122 — Ramal ${isPoa ? '2500' : '1500'}`
      );
    }

    if (norm.includes('secretaria') || norm.includes('matricula') || norm.includes('historico')) {
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      return (
        `🏛️ **Secretaria Acadêmica — ${campus}**\n\n` +
        'Matrículas, aproveitamento de disciplinas, atestados e históricos.\n\n' +
        `🕒 **Horários:** Seg–Sex ${isPoa ? '09:00 às 20:00' : '08:30 às 20:00'}.\n` +
        '• **Acessibilidade:** atendimento prioritário, balcão rebaixado e intérprete de Libras disponível.'
      );
    }

    if (norm.includes('locais') || norm.includes('setores') || isPoa || isSl) {
      return (
        '🏛️ **Setores institucionais disponíveis por campus:**\n' +
        '• **São Leopoldo:** Biblioteca Central, Secretaria Acadêmica, Núcleo de Acessibilidade (NAI), Financeiro, Laboratórios de Informática.\n' +
        '• **Porto Alegre:** Biblioteca, Secretaria Acadêmica, Núcleo de Acessibilidade (NAI), Financeiro.\n\n' +
        'Experimente perguntar: *"Horários da biblioteca em São Leopoldo"* ou *"Contatos do NAI em Porto Alegre"*.'
      );
    }

    return null;
  }

  private resolveAcademic(norm: string): { readonly answer: string; readonly intent: string } | null {
    if (norm.includes('escala')) {
      return {
        intent: 'aprofundar_topico',
        answer:
          '🔎 **Aprofundamento — Escala Cartográfica** (Geografia)\n\n' +
          'A escala cartográfica expressa a proporção matemática entre uma distância medida no mapa e a distância real correspondente na Terra.\n\n' +
          '**Passo a passo:**\n' +
          '1. Identifique se a escala é numérica (ex.: 1:100.000) ou gráfica.\n' +
          '2. Na escala 1:100.000, 1 cm no mapa equivale a 100.000 cm (1 km) no terreno.\n' +
          '3. Para converter centímetros em quilômetros, corte 5 zeros.\n\n' +
          '**Referência confiável:** [IBGE — Atlas Geográfico Escolar](https://atlasescolar.ibge.gov.br/)',
      };
    }

    if (norm.includes('wcag')) {
      return {
        intent: 'aprofundar_topico',
        answer:
          '🔎 **Aprofundamento — Acessibilidade Web (WCAG 2.1)** (Ciência da Computação)\n\n' +
          'As diretrizes do W3C organizam a acessibilidade digital em 4 princípios (POUR):\n' +
          '1. **Perceptível:** textos alternativos, legendas, Libras e contraste adequado.\n' +
          '2. **Operável:** foco visível e navegação completa por teclado.\n' +
          '3. **Compreensível:** linguagem clara e previsível.\n' +
          '4. **Robusto:** HTML semântico e compatibilidade com leitores de tela.',
      };
    }

    if (norm.includes('fotossintese')) {
      return {
        intent: 'aprofundar_topico',
        answer:
          '🔎 **Aprofundamento — Fotossíntese** (Ciências)\n\n' +
          'Processo pelo qual plantas e algas convertem luz solar, água e CO₂ em glicose e oxigênio.\n\n' +
          '**Etapas:**\n' +
          '1. **Fase clara:** captura de luz solar pela clorofila.\n' +
          '2. **Fase escura (Ciclo de Calvin):** produção de glicose.',
      };
    }

    if (norm.includes('geografia') || norm.includes('disciplina')) {
      return {
        intent: 'buscar_conteudo_disciplina',
        answer:
          '📚 **Conteúdos de Geografia (e outras 5 disciplinas disponíveis)**\n\n' +
          '- **Mapas e Elementos Cartográficos**: título, legenda, escala e orientação.\n' +
          '- **Coordenadas Geográficas**: latitude (N/S) e longitude (L/O).\n' +
          '- **Escala Cartográfica**: proporção entre mapa e terreno real.\n' +
          '- **Climas da Terra**: fatores térmicos e pluviométricos.\n\n' +
          'Também temos **Matemática**, **Ciência da Computação**, **Ciências**, **História** e **Português**!',
      };
    }

    if (norm.includes('video')) {
      return {
        intent: 'buscar_video_educacional',
        answer:
          '🎬 **Vídeos educativos com legendas recomendados:**\n' +
          '• [Cartografia, Escalas e Coordenadas](https://www.youtube.com/results?search_query=cartografia+escalas+coordenadas+legendado) — aulas com legendas ocultas (CC).\n' +
          '• [Acessibilidade Web WCAG e Leitores de Tela](https://www.youtube.com/results?search_query=acessibilidade+web+wcag+portugues) — guia prático em português.',
      };
    }

    return null;
  }

  private resolveSimplifiedTopic(norm: string): string | null {
    if (norm.includes('biblioteca') || norm.includes('braille')) {
      const isPoa = norm.includes('porto alegre') || norm.includes('poa');
      return (
        `✨ **Versão Simplificada — Biblioteca (${isPoa ? 'Porto Alegre' : 'São Leopoldo'})**\n\n` +
        `• **Horário:** segunda a sexta das ${isPoa ? '08h às 21h30' : '08h às 22h'} e sábado pela manhã.\n` +
        '• **Acessibilidade:** piso tátil, elevadores em Braille, computadores com leitor de tela NVDA e livros em Braille ou áudio DAISY gratuitos.'
      );
    }
    if (norm.includes('nai') || (norm.includes('acessibilidade') && !norm.includes('wcag'))) {
      return (
        '✨ **Versão Simplificada — NAI (Acessibilidade)**\n\n' +
        '• O NAI oferece **intérprete de Libras**, provas adaptadas, audiodescrição e materiais acessíveis.\n' +
        '• **Atendimento:** segunda a sexta (08h às 21h) pelo e-mail **nai@universidade-modelo.edu.br**.'
      );
    }
    if (norm.includes('escala')) {
      return (
        '✨ **Versão Simplificada — Escala Cartográfica**\n\n' +
        'A escala diz quantas vezes um lugar real foi encolhido para caber no desenho do mapa. ' +
        'Por exemplo: na escala **1:100.000**, cada **1 cm** na régua equivale a **1 km** de verdade.'
      );
    }
    if (norm.includes('wcag')) {
      return (
        '✨ **Versão Simplificada — Acessibilidade Web (WCAG)**\n\n' +
        'Um site acessível segue 4 ideias: todo mundo consegue **perceber** (texto, voz ou Libras), ' +
        '**navegar** só com teclado, **entender** fácil e usar com **leitores de tela**.'
      );
    }
    return null;
  }

  private shortenText(raw: string): string {
    const lines = raw
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    return `✨ **Versão Simplificada:**\n\n${lines.slice(0, 5).join('\n')}`;
  }

  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
}
