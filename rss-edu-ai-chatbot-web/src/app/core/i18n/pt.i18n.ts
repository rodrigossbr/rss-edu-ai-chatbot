import { RssI18nDictionary } from '@rssbr/i18n-translate';

export default class EduChatbotPtDictionary implements RssI18nDictionary {
  public getValues() {
    return {
      langToggleAria: 'Alternar idioma para Inglês',
      langToggleTitle: 'Switch to English',
      skipToChat: 'Pular para o chat acessível',
      brandTag: 'Educação Inclusiva • Deficiência Visual & Auditiva',
      statusCloudTitle: 'Conectado ao backend Django no Google Cloud Run',
      statusCloudLabel: 'Cloud Run API',
      statusDemoTitle:
        'Executando motor interativo local no GitHub Pages (base institucional embarcada)',
      statusDemoLabel: 'Demo Interativo',
      statusConnecting: 'Conectando...',
      apiDocsAria: 'Abrir documentação Swagger da API',
      fontGroupAria: 'Tamanho do texto',
      fontDecreaseAria: 'Diminuir tamanho da fonte',
      fontDecreaseTitle: 'Diminuir fonte',
      fontResetAria: 'Tamanho da fonte atual: {{percent}} por cento. Clique para restaurar.',
      fontResetTitle: 'Restaurar tamanho da fonte',
      fontIncreaseAria: 'Aumentar tamanho da fonte',
      fontIncreaseTitle: 'Aumentar fonte',
      highContrastAria: 'Alternar modo de alto contraste WCAG AAA',
      highContrastTitle: 'Alto Contraste WCAG AAA',
      highContrastLabel: 'Alto Contraste',
      themeToLightAria: 'Mudar para tema claro',
      themeToDarkAria: 'Mudar para tema escuro',
      themeToLightTitle: 'Tema claro',
      themeToDarkTitle: 'Tema escuro',
      aboutAria: 'Abrir informações sobre o projeto e recursos de inclusão',
      aboutLabel: 'Sobre',
      githubAria: 'Abrir repositório no GitHub',
      a11yBarAria: 'Preferências rápidas de acessibilidade',
      simplifiedChip: '✨ Texto Simplificado',
      autoReadChip: '🔊 Ler Respostas Automaticamente',
      focusTtsChip: '⌨️ Anunciar Foco (Tab)',
      voiceLabel: 'Voz:',
      voiceRateAria: 'Velocidade da síntese de voz',
      openVlibrasAria: 'Abrir painel do intérprete virtual VLibras',
      openVlibrasChip: '🤟 Abrir VLibras',
      newChatChip: '↺ Nova Conversa',
      suggestionsAria: 'Sugestões de perguntas',
      mainHeadingSr: 'Conversa acessível com o assistente educacional ED',
      chatFeedAria: 'Histórico de mensagens do chat',
      avatarUser: 'Você',
      badgeAi: '⚠️ Texto gerado por IA generativa',
      badgeVerified: '✓ Fonte institucional verificada',
      badgeSystem: 'ED • Assistente Inclusivo',
      badgeSimplified: '✨ Simplificado',
      badgeRecovery: '🔄 Recuperação adaptativa',
      msgActionsAria: 'Ações de acessibilidade e avaliação',
      stopReadingAria: 'Parar leitura desta resposta',
      readAloudAria: 'Ouvir esta resposta em voz alta',
      stopBtn: '⏹ Parar',
      listenBtn: '🔊 Ouvir',
      librasAria: 'Traduzir esta resposta em Libras usando VLibras',
      librasLoadingBtn: '⏳ Carregando Libras...',
      librasBtn: '🤟 Ver em Libras',
      simplifyAria: 'Gerar versão simplificada desta resposta',
      simplifyBtn: '✨ Simplificar',
      feedbackUpAria: 'Marcar resposta como útil',
      feedbackUpBtn: '👍 Útil',
      feedbackDownAria: 'Marcar resposta como não útil para receber explicação adaptada',
      feedbackDownBtn: '👎 Não gostei',
      typingIndicator: 'ED está preparando uma resposta acessível...',
      composerAria: 'Enviar pergunta ao assistente ED',
      listeningBanner: '🎙️ Ouvindo: "{{transcript}}"',
      inputLabelSr: 'Digite ou dite sua pergunta',
      inputPlaceholder: 'Pergunte sobre campus, NAI, disciplinas ou clique no microfone...',
      voiceStopAria: 'Parar ditado por voz',
      voiceStartAria: 'Ativar ditado por voz',
      voiceTitle: 'Ditado por voz (PT-BR)',
      voiceListeningBtn: '⏹ Ouvindo',
      voiceSpeakBtn: '🎙️ Falar',
      sendBtn: 'Enviar',
      welcomeText:
        'Olá! Eu sou o **ED**, assistente educacional **inclusivo** desenvolvido para apoiar estudantes com **deficiência visual e auditiva**.\n\n' +
        'Você pode digitar ou usar o **microfone**, ouvir qualquer resposta com **leitura por voz (TTS)**, traduzir para **Libras (VLibras)**, ativar **Alto Contraste (WCAG AAA)** ou pedir **Texto Simplificado**.\n\n' +
        'Experimente uma das sugestões abaixo ou faça sua pergunta!',
      aiTtsPrefix: 'Aviso de transparência: texto gerado por inteligência artificial generativa. ',
      announceTranscript: 'Transcrição por voz capturada: {{transcript}}',
      announceFeedbackUp: 'Feedback positivo registrado. Obrigado!',
      announceFeedbackDown:
        'Feedback negativo registrado. Na próxima pergunta, o ED ajustará a explicação para um formato mais simples.',
      announceOpenVlibras:
        'Abrindo painel do intérprete virtual VLibras. Clique em qualquer texto para traduzir.',
      announceTranslateVlibras: 'Enviando mensagem para o intérprete virtual VLibras.',
      announceVoiceStopped: 'Ditado por voz encerrado.',
      announceVoiceStarted: 'Ditado por voz iniciado. Pode falar.',
      announceNewChat: 'Nova conversa iniciada com o assistente ED.',
      announceAiResponse: 'Nova resposta do ED gerada por IA generativa.',
      announceBotResponse: 'Nova resposta do ED disponível.',
      focusRoleButton: 'botão',
      focusRoleLink: 'link',
      focusStateOn: 'ativado',
      focusStateOff: 'desativado',
      suggestedPrompts: {
        library: {
          label: 'Horários da Biblioteca (SL)',
          prompt:
            'Quais são os horários e recursos de acessibilidade da biblioteca em São Leopoldo?',
          category: 'Institucional',
        },
        nai: {
          label: 'Apoio do NAI (Libras / Braille)',
          prompt:
            'Como solicitar intérprete de Libras ou material acessível no NAI em Porto Alegre?',
          category: 'Acessibilidade',
        },
        mapScale: {
          label: 'Aprofundar: Escala Cartográfica',
          prompt: 'Explique escala cartográfica em Geografia com passo a passo',
          category: 'Conteúdo',
        },
        wcag: {
          label: 'Acessibilidade Web (WCAG)',
          prompt: 'Quais são os 4 princípios da WCAG 2.1 em Ciência da Computação?',
          category: 'Conteúdo',
        },
        videos: {
          label: 'Vídeos com Legendas',
          prompt:
            'Me recomende vídeos educacionais legendados sobre cartografia e acessibilidade',
          category: 'Acessibilidade',
        },
        aiTip: {
          label: 'Dica com IA Generativa',
          prompt: 'Como organizar uma rotina inclusiva de estudos para provas universitárias?',
          category: 'IA Generativa',
        },
      },
      aboutModal: {
        title: 'Sobre o ED — Educação Inclusiva com IA',
        closeAria: 'Fechar janela sobre o projeto',
        introBefore: 'O ',
        introStrong1: 'RSS Edu AI Chatbot (ED)',
        introMiddle1:
          ' é um assistente educacional inclusivo de arquitetura híbrida (base institucional verificada + ',
        introStrong2: 'Gemini 3.5 Flash Lite',
        introMiddle2: '), projetado para promover autonomia de estudantes com ',
        introStrong3: 'deficiência visual e auditiva',
        introAfter: ' no ambiente universitário.',
        pillarsHeading: 'Recursos de Inclusão (WCAG 2.1 & AAA)',
        visualStrong: 'Deficiência Visual:',
        visualTextBefore:
          ' síntese de voz (Web Speech TTS), ditado por voz (STT), anúncio de foco por teclado (',
        visualTextMiddle: '), escala tipográfica (90%–135%) e tema ',
        visualStrong2: 'Alto Contraste AAA',
        visualAfter: '.',
        hearingStrong: 'Deficiência Auditiva:',
        hearingTextBefore: ' tradução sob demanda em ',
        hearingStrong2: 'Libras (VLibras)',
        hearingTextMiddle: ', vídeos educativos legendados e modo de ',
        hearingStrong3: 'Texto Simplificado',
        hearingAfter: '.',
        transparencyStrong: 'Transparência de IA:',
        transparencyText:
          ' toda resposta gerada por IA generativa (Gemini 3.5 Flash Lite) exibe aviso explícito visual, semântico (ARIA) e narrado em áudio.',
        recoveryStrong: 'Recuperação Adaptativa:',
        recoveryTextBefore: ' clicar em ',
        recoveryEm: '👎 Não gostei',
        recoveryTextMiddle:
          ' instrui o motor a reformular a explicação de modo mais simples na interação seguinte, sem armazenar dados pessoais (apenas ',
        recoveryAfter: ' anônimo).',
      },
    } as const;
  }
}

export type EduChatbotPtValues = ReturnType<EduChatbotPtDictionary['getValues']>;

declare module '@rssbr/i18n-translate' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface RssI18nSchema extends EduChatbotPtValues {}
}
