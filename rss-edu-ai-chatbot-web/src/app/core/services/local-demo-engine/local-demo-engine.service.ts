import { Injectable } from '@angular/core';
import { AppLang } from '../../i18n/i18n.dictionary';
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

  public ask(payload: AskRequestPayload, lang: AppLang = 'pt'): AskResponsePayload {
    const text = payload.text.trim();
    const norm = this.normalize(text);
    const isEn = lang === 'en';

    // 1. Direct simplification mode (preserves real institutional & academic facts)
    if (payload.simplify) {
      const simplifiedInstitutional = this.resolveSimplifiedTopic(norm, isEn);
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

      const inst = this.resolveInstitutional(norm, isEn);
      if (inst) {
        return {
          answer: this.shortenText(inst, isEn),
          intent: 'institucional_simplificado',
          source_type: 'institutional',
          ai_generated: false,
          simplified: true,
          recovery_applied: false,
        };
      }

      const acad = this.resolveAcademic(norm, isEn);
      if (acad) {
        return {
          answer: this.shortenText(acad.answer, isEn),
          intent: `${acad.intent}_simplificado`,
          source_type: 'institutional',
          ai_generated: false,
          simplified: true,
          recovery_applied: false,
        };
      }

      return {
        answer: isEn
          ? `✨ **Simplified Version:**\n` +
            `1. In short about *"${text.slice(0, 90)}"*: focus on the core idea in plain words.\n` +
            `2. Break the concept into 3 short steps and link it to a daily-life example.\n` +
            `3. If helpful, click **Listen** or **View in Libras** to review in your preferred format.`
          : `✨ **Versão Simplificada:**\n` +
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
        answer: isEn
          ? `🔄 **Let's try a simpler approach!**\n\n` +
            `I noticed my previous answer didn't fully help. About *"${text}"*:\n` +
            `1. **Core idea:** focus on one step at a time, without technical jargon.\n` +
            `2. **Practical tip:** for official campus info, name the sector and campus (e.g. *library hours in São Leopoldo* or *NAI contacts in Porto Alegre*).\n` +
            `3. **Accessibility:** enable **Simplified Text**, **Auto-Read (TTS)**, or **VLibras** in the top bar.\n\n` +
            `Is this explanation clearer?`
          : `🔄 **Vamos tentar de uma forma mais simples!**\n\n` +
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
    if (
      ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'hello', 'hi', 'hey'].includes(norm)
    ) {
      return {
        answer: isEn
          ? 'Hello! I am **ED**, your inclusive educational assistant. I can share campus hours, contacts, and FAQs (including the **Accessibility Center — NAI**), explain academic subjects, or simplify answers for **text-to-speech (TTS)** and **Libras**. How can I help today?'
          : 'Olá! Eu sou o **ED**, seu assistente educacional inclusivo. Posso informar horários, contatos e FAQs dos campi (incluindo o **Núcleo de Acessibilidade — NAI**), explicar conteúdos de disciplinas ou simplificar respostas para leitura por voz (TTS) e **Libras**. Como posso ajudar hoje?',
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
      norm.includes('ajuda') ||
      norm.includes('what can you do') ||
      norm.includes('how do you work') ||
      norm.includes('help')
    ) {
      return {
        answer: isEn
          ? 'I am **ED**, an inclusive AI educational assistant!\n\n' +
            '• **Verified institutional data:** opening hours, contacts, FAQs, and Accessibility Center (NAI) support in São Leopoldo and Porto Alegre.\n' +
            '• **Subjects & deep dives:** Geography, Mathematics, Computer Science (WCAG/Algorithms), Science, History, and Portuguese.\n' +
            '• **Captioned educational videos** curated by topic.\n' +
            '• **Native accessibility:** voice (STT/TTS), Brazilian Sign Language (VLibras), WCAG AAA high contrast, and text simplification.'
          : 'Eu sou o **ED**, assistente educacional inclusivo com IA!\n\n' +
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
    const institutional = this.resolveInstitutional(norm, isEn);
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
    const academic = this.resolveAcademic(norm, isEn);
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
      answer: isEn
        ? `Great question about **${text}**!\n\n` +
          'To organize your learning effectively:\n' +
          '1. **Start with the goal:** pick one core question you want to answer today.\n' +
          '2. **Use multiple channels:** combine short reading, text-to-speech (TTS), and visual or sign-language review.\n' +
          '3. **Check understanding:** explain the concept in your own words in 3 short sentences.\n\n' +
          '*(When connected to the Cloud Run + Gemini 3.5 Flash Lite backend, this answer is generated dynamically by the LLM.)*'
        : `Ótima pergunta sobre **${text}**!\n\n` +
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

  private resolveInstitutional(norm: string, isEn: boolean): string | null {
    const isPoa = norm.includes('porto alegre') || norm.includes('poa');
    const isSl = norm.includes('sao leopoldo') || norm.includes('leopoldo');

    if (
      norm.includes('biblioteca') ||
      norm.includes('library') ||
      norm.includes('braille') ||
      norm.includes('livro') ||
      norm.includes('book')
    ) {
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      if (norm.includes('faq') || norm.includes('perguntas')) {
        return isEn
          ? `❓ **FAQ — Library (${campus})**\n\n` +
              '1. **How do I request a book in Braille, DAISY audio, or accessible PDF?**\n' +
              '   → Send the title and course to the library accessibility desk 5 business days in advance (free service).\n\n' +
              '2. **Can I reserve a quiet booth to use a screen reader?**\n' +
              '   → Yes! Priority booths are equipped with NVDA and headphones.'
          : `❓ **FAQ — Biblioteca (${campus})**\n\n` +
              '1. **Como solicitar livro em Braille, áudio DAISY ou PDF acessível?**\n' +
              '   → Envie o título e a disciplina ao setor de acessibilidade da biblioteca com 5 dias úteis de antecedência (serviço gratuito).\n\n' +
              '2. **Posso reservar cabine silenciosa para usar leitor de tela?**\n' +
              '   → Sim! Há cabines prioritárias equipadas com NVDA e fones de ouvido.';
      }
      return isEn
        ? `🏛️ **Central Library — ${campus}**\n\n` +
            'Physical and digital lending, study booths, and an accessible information desk.\n\n' +
            `🕒 **Hours:** Mon–Fri ${isPoa ? '08:00 to 21:30' : '08:00 to 22:00'}; Sat ${isPoa ? '09:00 to 13:00' : '08:30 to 17:00'}; Sun Closed.\n\n` +
            '**Accessibility Resources:**\n' +
            '• Tactile guiding floors and Braille elevator signage.\n' +
            '• Workstations with NVDA screen reader and electronic magnifiers.\n' +
            '• Accessible collection in Braille and DAISY audio on demand.'
        : `🏛️ **Biblioteca Central — ${campus}**\n\n` +
            'Empréstimo de obras físicas e digitais, cabines de estudo e setor de acessibilidade informacional.\n\n' +
            `🕒 **Horários:** Seg–Sex ${isPoa ? '08:00 às 21:30' : '08:00 às 22:00'}; Sáb ${isPoa ? '09:00 às 13:00' : '08:30 às 17:00'}; Dom Fechado.\n\n` +
            '**Recursos de Acessibilidade:**\n' +
            '• Piso tátil direcional e elevadores com sinalização em Braille.\n' +
            '• Estações com leitor de tela NVDA e lupas eletrônicas.\n' +
            '• Acervo acessível em Braille e áudio DAISY sob demanda.';
    }

    if (
      norm.includes('acessibilidade') ||
      norm.includes('accessibility') ||
      norm.includes('nai') ||
      norm.includes('interprete') ||
      norm.includes('interpreter') ||
      norm.includes('libras')
    ) {
      if (norm.includes('wcag') || norm.includes('video')) {
        return null;
      }
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      return isEn
        ? `🏛️ **Accessibility & Inclusion Center (NAI) — ${campus}**\n\n` +
            'Pedagogical support, Libras interpreters, adapted exams, audio description, and assistive tech loans.\n\n' +
            `🕒 **Hours:** Mon–Fri ${isPoa ? '09:00 to 20:00' : '08:00 to 21:00'}.\n` +
            `• **Email:** ${isPoa ? 'nai.poa' : 'nai'}@universidade-modelo.edu.br\n` +
            `• **Phone / Libras Video:** +55 (51) 3591-1122 — Ext. ${isPoa ? '2500' : '1500'}`
        : `🏛️ **Núcleo de Acessibilidade e Inclusão (NAI) — ${campus}**\n\n` +
            'Apoio pedagógico, intérpretes de Libras, provas adaptadas, audiodescrição e empréstimo de tecnologia assistiva.\n\n' +
            `🕒 **Horários:** Seg–Sex ${isPoa ? '09:00 às 20:00' : '08:00 às 21:00'}.\n` +
            `• **E-mail:** ${isPoa ? 'nai.poa' : 'nai'}@universidade-modelo.edu.br\n` +
            `• **Telefone / Vídeo Libras:** (51) 3591-1122 — Ramal ${isPoa ? '2500' : '1500'}`;
    }

    if (
      norm.includes('secretaria') ||
      norm.includes('registrar') ||
      norm.includes('matricula') ||
      norm.includes('enrollment') ||
      norm.includes('historico')
    ) {
      const campus = isPoa ? 'Porto Alegre' : 'São Leopoldo';
      return isEn
        ? `🏛️ **Academic Registrar — ${campus}**\n\n` +
            'Enrollment, credit transfers, certificates, and academic transcripts.\n\n' +
            `🕒 **Hours:** Mon–Fri ${isPoa ? '09:00 to 20:00' : '08:30 to 20:00'}.\n` +
            '• **Accessibility:** priority service, lowered counter, and Libras interpreter available.'
        : `🏛️ **Secretaria Acadêmica — ${campus}**\n\n` +
            'Matrículas, aproveitamento de disciplinas, atestados e históricos.\n\n' +
            `🕒 **Horários:** Seg–Sex ${isPoa ? '09:00 às 20:00' : '08:30 às 20:00'}.\n` +
            '• **Acessibilidade:** atendimento prioritário, balcão rebaixado e intérprete de Libras disponível.';
    }

    if (
      norm.includes('locais') ||
      norm.includes('setores') ||
      norm.includes('sectors') ||
      isPoa ||
      isSl
    ) {
      return isEn
        ? '🏛️ **Institutional sectors available by campus:**\n' +
            '• **São Leopoldo:** Central Library, Academic Registrar, Accessibility Center (NAI), Finance, Computer Labs.\n' +
            '• **Porto Alegre:** Library, Academic Registrar, Accessibility Center (NAI), Finance.\n\n' +
            'Try asking: *"Library hours in São Leopoldo"* or *"NAI contacts in Porto Alegre"*.'
        : '🏛️ **Setores institucionais disponíveis por campus:**\n' +
            '• **São Leopoldo:** Biblioteca Central, Secretaria Acadêmica, Núcleo de Acessibilidade (NAI), Financeiro, Laboratórios de Informática.\n' +
            '• **Porto Alegre:** Biblioteca, Secretaria Acadêmica, Núcleo de Acessibilidade (NAI), Financeiro.\n\n' +
            'Experimente perguntar: *"Horários da biblioteca em São Leopoldo"* ou *"Contatos do NAI em Porto Alegre"*.';
    }

    return null;
  }

  private resolveAcademic(
    norm: string,
    isEn: boolean,
  ): { readonly answer: string; readonly intent: string } | null {
    if (norm.includes('escala') || norm.includes('map scale') || norm.includes('cartographic')) {
      return {
        intent: 'aprofundar_topico',
        answer: isEn
          ? '🔎 **Deep Dive — Cartographic Map Scale** (Geography)\n\n' +
            'A map scale expresses the mathematical ratio between a distance measured on the map and the corresponding real-world distance on Earth.\n\n' +
            '**Step by step:**\n' +
            '1. Identify whether the scale is numeric (e.g. 1:100,000) or graphic.\n' +
            '2. At 1:100,000, 1 cm on the map equals 100,000 cm (1 km) on the ground.\n' +
            '3. To convert centimeters to kilometers, remove 5 zeros.\n\n' +
            '**Trusted reference:** [IBGE — School Geographic Atlas](https://atlasescolar.ibge.gov.br/)'
          : '🔎 **Aprofundamento — Escala Cartográfica** (Geografia)\n\n' +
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
        answer: isEn
          ? '🔎 **Deep Dive — Web Accessibility (WCAG 2.1)** (Computer Science)\n\n' +
            'W3C guidelines organize digital accessibility into 4 principles (POUR):\n' +
            '1. **Perceivable:** alt text, captions, sign language, and proper contrast.\n' +
            '2. **Operable:** visible focus and full keyboard navigation.\n' +
            '3. **Understandable:** clear and predictable language.\n' +
            '4. **Robust:** semantic HTML and screen-reader compatibility.'
          : '🔎 **Aprofundamento — Acessibilidade Web (WCAG 2.1)** (Ciência da Computação)\n\n' +
            'As diretrizes do W3C organizam a acessibilidade digital em 4 princípios (POUR):\n' +
            '1. **Perceptível:** textos alternativos, legendas, Libras e contraste adequado.\n' +
            '2. **Operável:** foco visível e navegação completa por teclado.\n' +
            '3. **Compreensível:** linguagem clara e previsível.\n' +
            '4. **Robusto:** HTML semântico e compatibilidade com leitores de tela.',
      };
    }

    if (norm.includes('fotossintese') || norm.includes('photosynthesis')) {
      return {
        intent: 'aprofundar_topico',
        answer: isEn
          ? '🔎 **Deep Dive — Photosynthesis** (Science)\n\n' +
            'Process through which plants and algae convert sunlight, water, and CO₂ into glucose and oxygen.\n\n' +
            '**Stages:**\n' +
            '1. **Light-dependent stage:** sunlight captured by chlorophyll.\n' +
            '2. **Calvin Cycle:** glucose synthesis.'
          : '🔎 **Aprofundamento — Fotossíntese** (Ciências)\n\n' +
            'Processo pelo qual plantas e algas convertem luz solar, água e CO₂ em glicose e oxigênio.\n\n' +
            '**Etapas:**\n' +
            '1. **Fase clara:** captura de luz solar pela clorofila.\n' +
            '2. **Fase escura (Ciclo de Calvin):** produção de glicose.',
      };
    }

    if (
      norm.includes('geografia') ||
      norm.includes('geography') ||
      norm.includes('disciplina') ||
      norm.includes('subject')
    ) {
      return {
        intent: 'buscar_conteudo_disciplina',
        answer: isEn
          ? '📚 **Geography Topics (plus 5 more subjects available)**\n\n' +
            '- **Maps & Cartographic Elements:** title, legend, scale, and orientation.\n' +
            '- **Geographic Coordinates:** latitude (N/S) and longitude (E/W).\n' +
            '- **Map Scale:** ratio between map and real terrain.\n' +
            '- **Earth Climates:** thermal and rainfall factors.\n\n' +
            'We also cover **Mathematics**, **Computer Science**, **Science**, **History**, and **Portuguese**!'
          : '📚 **Conteúdos de Geografia (e outras 5 disciplinas disponíveis)**\n\n' +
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
        answer: isEn
          ? '🎬 **Recommended captioned educational videos:**\n' +
            '• [Cartography, Map Scales & Coordinates](https://www.youtube.com/results?search_query=cartography+map+scale+coordinates+captioned) — lessons with closed captions (CC).\n' +
            '• [Web Accessibility WCAG & Screen Readers](https://www.youtube.com/results?search_query=web+accessibility+wcag+screen+reader) — practical accessibility guide.'
          : '🎬 **Vídeos educativos com legendas recomendados:**\n' +
            '• [Cartografia, Escalas e Coordenadas](https://www.youtube.com/results?search_query=cartografia+escalas+coordenadas+legendado) — aulas com legendas ocultas (CC).\n' +
            '• [Acessibilidade Web WCAG e Leitores de Tela](https://www.youtube.com/results?search_query=acessibilidade+web+wcag+portugues) — guia prático em português.',
      };
    }

    return null;
  }

  private resolveSimplifiedTopic(norm: string, isEn: boolean): string | null {
    if (norm.includes('biblioteca') || norm.includes('library') || norm.includes('braille')) {
      const isPoa = norm.includes('porto alegre') || norm.includes('poa');
      return isEn
        ? `✨ **Simplified Version — Library (${isPoa ? 'Porto Alegre' : 'São Leopoldo'})**\n\n` +
            `• **Hours:** Mon–Fri ${isPoa ? '08:00–21:30' : '08:00–22:00'} and Saturday morning.\n` +
            '• **Accessibility:** tactile floors, Braille elevators, NVDA screen-reader workstations, and free Braille or DAISY audio books.'
        : `✨ **Versão Simplificada — Biblioteca (${isPoa ? 'Porto Alegre' : 'São Leopoldo'})**\n\n` +
            `• **Horário:** segunda a sexta das ${isPoa ? '08h às 21h30' : '08h às 22h'} e sábado pela manhã.\n` +
            '• **Acessibilidade:** piso tátil, elevadores em Braille, computadores com leitor de tela NVDA e livros em Braille ou áudio DAISY gratuitos.';
    }
    if (
      norm.includes('nai') ||
      ((norm.includes('acessibilidade') || norm.includes('accessibility')) &&
        !norm.includes('wcag'))
    ) {
      return isEn
        ? '✨ **Simplified Version — NAI (Accessibility)**\n\n' +
            '• NAI provides **Libras interpreters**, adapted exams, audio description, and accessible study materials.\n' +
            '• **Support:** Mon–Fri (08:00–21:00) via email **nai@universidade-modelo.edu.br**.'
        : '✨ **Versão Simplificada — NAI (Acessibilidade)**\n\n' +
            '• O NAI oferece **intérprete de Libras**, provas adaptadas, audiodescrição e materiais acessíveis.\n' +
            '• **Atendimento:** segunda a sexta (08h às 21h) pelo e-mail **nai@universidade-modelo.edu.br**.';
    }
    if (norm.includes('escala') || norm.includes('map scale')) {
      return isEn
        ? '✨ **Simplified Version — Map Scale**\n\n' +
            'Map scale tells how many times a real place was shrunk to fit on a map. ' +
            'For example: at **1:100,000**, every **1 cm** on the ruler equals **1 km** in real life.'
        : '✨ **Versão Simplificada — Escala Cartográfica**\n\n' +
            'A escala diz quantas vezes um lugar real foi encolhido para caber no desenho do mapa. ' +
            'Por exemplo: na escala **1:100.000**, cada **1 cm** na régua equivale a **1 km** de verdade.';
    }
    if (norm.includes('wcag')) {
      return isEn
        ? '✨ **Simplified Version — Web Accessibility (WCAG)**\n\n' +
            'An accessible website follows 4 ideas: everyone can **perceive** content (text, voice, or sign language), ' +
            '**navigate** with keyboard only, **understand** easily, and use **screen readers**.'
        : '✨ **Versão Simplificada — Acessibilidade Web (WCAG)**\n\n' +
            'Um site acessível segue 4 ideias: todo mundo consegue **perceber** (texto, voz ou Libras), ' +
            '**navegar** só com teclado, **entender** fácil e usar com **leitores de tela**.';
    }
    return null;
  }

  private shortenText(raw: string, isEn: boolean): string {
    const lines = raw
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);
    const heading = isEn ? '✨ **Simplified Version:**' : '✨ **Versão Simplificada:**';
    return `${heading}\n\n${lines.slice(0, 5).join('\n')}`;
  }

  private normalize(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFKD')
      .replace(/[\u0300-\u036f]/g, '')
      .trim();
  }
}
