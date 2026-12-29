import { SuggestedPrompt } from '../models/chat.models';

export type AppLang = 'pt' | 'en';

export interface EduChatbotDictionary {
  readonly langToggleAria: string;
  readonly langToggleTitle: string;
  readonly skipToChat: string;
  readonly brandTag: string;
  readonly statusCloudTitle: string;
  readonly statusCloudLabel: string;
  readonly statusDemoTitle: string;
  readonly statusDemoLabel: string;
  readonly statusConnecting: string;
  readonly apiDocsAria: string;
  readonly fontGroupAria: string;
  readonly fontDecreaseAria: string;
  readonly fontDecreaseTitle: string;
  readonly fontResetAriaBefore: string;
  readonly fontResetAriaAfter: string;
  readonly fontResetTitle: string;
  readonly fontIncreaseAria: string;
  readonly fontIncreaseTitle: string;
  readonly highContrastAria: string;
  readonly highContrastTitle: string;
  readonly highContrastLabel: string;
  readonly themeToLightAria: string;
  readonly themeToDarkAria: string;
  readonly themeToLightTitle: string;
  readonly themeToDarkTitle: string;
  readonly aboutAria: string;
  readonly aboutLabel: string;
  readonly githubAria: string;
  readonly a11yBarAria: string;
  readonly simplifiedChip: string;
  readonly autoReadChip: string;
  readonly focusTtsChip: string;
  readonly voiceLabel: string;
  readonly voiceRateAria: string;
  readonly openVlibrasAria: string;
  readonly openVlibrasChip: string;
  readonly newChatChip: string;
  readonly suggestionsAria: string;
  readonly mainHeadingSr: string;
  readonly chatFeedAria: string;
  readonly avatarUser: string;
  readonly badgeAi: string;
  readonly badgeVerified: string;
  readonly badgeSystem: string;
  readonly badgeSimplified: string;
  readonly badgeRecovery: string;
  readonly msgActionsAria: string;
  readonly stopReadingAria: string;
  readonly readAloudAria: string;
  readonly stopBtn: string;
  readonly listenBtn: string;
  readonly librasAria: string;
  readonly librasLoadingBtn: string;
  readonly librasBtn: string;
  readonly simplifyAria: string;
  readonly simplifyBtn: string;
  readonly feedbackUpAria: string;
  readonly feedbackUpBtn: string;
  readonly feedbackDownAria: string;
  readonly feedbackDownBtn: string;
  readonly typingIndicator: string;
  readonly composerAria: string;
  readonly listeningPrefix: string;
  readonly inputLabelSr: string;
  readonly inputPlaceholder: string;
  readonly voiceStopAria: string;
  readonly voiceStartAria: string;
  readonly voiceTitle: string;
  readonly voiceListeningBtn: string;
  readonly voiceSpeakBtn: string;
  readonly sendBtn: string;
  readonly welcomeText: string;
  readonly aiTtsPrefix: string;
  readonly announceTranscriptPrefix: string;
  readonly announceFeedbackUp: string;
  readonly announceFeedbackDown: string;
  readonly announceOpenVlibras: string;
  readonly announceTranslateVlibras: string;
  readonly announceVoiceStopped: string;
  readonly announceVoiceStarted: string;
  readonly announceNewChat: string;
  readonly announceAiResponse: string;
  readonly announceBotResponse: string;
  readonly focusRoleButton: string;
  readonly focusRoleLink: string;
  readonly focusStateOn: string;
  readonly focusStateOff: string;
  readonly suggestedPrompts: readonly SuggestedPrompt[];
  readonly aboutModal: {
    readonly title: string;
    readonly closeAria: string;
    readonly introBefore: string;
    readonly introStrong1: string;
    readonly introMiddle1: string;
    readonly introStrong2: string;
    readonly introMiddle2: string;
    readonly introStrong3: string;
    readonly introAfter: string;
    readonly pillarsHeading: string;
    readonly visualStrong: string;
    readonly visualTextBefore: string;
    readonly visualTextMiddle: string;
    readonly visualStrong2: string;
    readonly visualAfter: string;
    readonly hearingStrong: string;
    readonly hearingTextBefore: string;
    readonly hearingStrong2: string;
    readonly hearingTextMiddle: string;
    readonly hearingStrong3: string;
    readonly hearingAfter: string;
    readonly transparencyStrong: string;
    readonly transparencyText: string;
    readonly recoveryStrong: string;
    readonly recoveryTextBefore: string;
    readonly recoveryEm: string;
    readonly recoveryTextMiddle: string;
    readonly recoveryAfter: string;
  };
}

export const EDU_CHATBOT_DICTIONARY: Readonly<Record<AppLang, EduChatbotDictionary>> = {
  pt: {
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
    fontResetAriaBefore: 'Tamanho da fonte atual: ',
    fontResetAriaAfter: ' por cento. Clique para restaurar.',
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
    listeningPrefix: '🎙️ Ouvindo: "',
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
    announceTranscriptPrefix: 'Transcrição por voz capturada: ',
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
    suggestedPrompts: [
      {
        label: 'Horários da Biblioteca (SL)',
        prompt: 'Quais são os horários e recursos de acessibilidade da biblioteca em São Leopoldo?',
        category: 'Institucional',
      },
      {
        label: 'Apoio do NAI (Libras / Braille)',
        prompt: 'Como solicitar intérprete de Libras ou material acessível no NAI em Porto Alegre?',
        category: 'Acessibilidade',
      },
      {
        label: 'Aprofundar: Escala Cartográfica',
        prompt: 'Explique escala cartográfica em Geografia com passo a passo',
        category: 'Conteúdo',
      },
      {
        label: 'Acessibilidade Web (WCAG)',
        prompt: 'Quais são os 4 princípios da WCAG 2.1 em Ciência da Computação?',
        category: 'Conteúdo',
      },
      {
        label: 'Vídeos com Legendas',
        prompt: 'Me recomende vídeos educacionais legendados sobre cartografia e acessibilidade',
        category: 'Acessibilidade',
      },
      {
        label: 'Dica com IA Generativa',
        prompt: 'Como organizar uma rotina inclusiva de estudos para provas universitárias?',
        category: 'IA Generativa',
      },
    ],
    aboutModal: {
      title: 'Sobre o ED — Educação Inclusiva com IA',
      closeAria: 'Fechar janela sobre o projeto',
      introBefore: 'O ',
      introStrong1: 'RSS Edu AI Chatbot (ED)',
      introMiddle1: ' é um assistente educacional inclusivo de arquitetura híbrida (base institucional verificada + ',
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
  },
  en: {
    langToggleAria: 'Switch language to Portuguese',
    langToggleTitle: 'Mudar para Português',
    skipToChat: 'Skip to accessible chat',
    brandTag: 'Inclusive Education • Visual & Hearing Impairments',
    statusCloudTitle: 'Connected to the Django backend on Google Cloud Run',
    statusCloudLabel: 'Cloud Run API',
    statusDemoTitle:
      'Running local interactive engine on GitHub Pages (embedded institutional base)',
    statusDemoLabel: 'Interactive Demo',
    statusConnecting: 'Connecting...',
    apiDocsAria: 'Open Swagger API documentation',
    fontGroupAria: 'Text size',
    fontDecreaseAria: 'Decrease font size',
    fontDecreaseTitle: 'Decrease font',
    fontResetAriaBefore: 'Current font size: ',
    fontResetAriaAfter: ' percent. Click to reset.',
    fontResetTitle: 'Reset font size',
    fontIncreaseAria: 'Increase font size',
    fontIncreaseTitle: 'Increase font',
    highContrastAria: 'Toggle WCAG AAA high contrast mode',
    highContrastTitle: 'WCAG AAA High Contrast',
    highContrastLabel: 'High Contrast',
    themeToLightAria: 'Switch to light theme',
    themeToDarkAria: 'Switch to dark theme',
    themeToLightTitle: 'Light theme',
    themeToDarkTitle: 'Dark theme',
    aboutAria: 'Open information about the project and inclusion features',
    aboutLabel: 'About',
    githubAria: 'Open repository on GitHub',
    a11yBarAria: 'Quick accessibility preferences',
    simplifiedChip: '✨ Simplified Text',
    autoReadChip: '🔊 Auto-Read Responses',
    focusTtsChip: '⌨️ Announce Focus (Tab)',
    voiceLabel: 'Voice:',
    voiceRateAria: 'Speech synthesis rate',
    openVlibrasAria: 'Open VLibras Brazilian Sign Language interpreter panel',
    openVlibrasChip: '🤟 Open VLibras',
    newChatChip: '↺ New Chat',
    suggestionsAria: 'Suggested questions',
    mainHeadingSr: 'Accessible conversation with educational assistant ED',
    chatFeedAria: 'Chat message history',
    avatarUser: 'You',
    badgeAi: '⚠️ Generated by generative AI',
    badgeVerified: '✓ Verified institutional source',
    badgeSystem: 'ED • Inclusive Assistant',
    badgeSimplified: '✨ Simplified',
    badgeRecovery: '🔄 Adaptive recovery',
    msgActionsAria: 'Accessibility and feedback actions',
    stopReadingAria: 'Stop reading this response',
    readAloudAria: 'Read this response aloud',
    stopBtn: '⏹ Stop',
    listenBtn: '🔊 Listen',
    librasAria: 'Translate this response into Brazilian Sign Language using VLibras',
    librasLoadingBtn: '⏳ Loading Libras...',
    librasBtn: '🤟 View in Libras',
    simplifyAria: 'Generate a simplified version of this response',
    simplifyBtn: '✨ Simplify',
    feedbackUpAria: 'Mark response as helpful',
    feedbackUpBtn: '👍 Helpful',
    feedbackDownAria: 'Mark response as not helpful to receive an adapted explanation',
    feedbackDownBtn: '👎 Not helpful',
    typingIndicator: 'ED is preparing an accessible response...',
    composerAria: 'Send question to assistant ED',
    listeningPrefix: '🎙️ Listening: "',
    inputLabelSr: 'Type or dictate your question',
    inputPlaceholder: 'Ask about campuses, NAI, subjects, or click the microphone...',
    voiceStopAria: 'Stop voice dictation',
    voiceStartAria: 'Start voice dictation',
    voiceTitle: 'Voice dictation (EN-US)',
    voiceListeningBtn: '⏹ Listening',
    voiceSpeakBtn: '🎙️ Speak',
    sendBtn: 'Send',
    welcomeText:
      'Hello! I am **ED**, an **inclusive** educational assistant built to support students with **visual and hearing impairments**.\n\n' +
      'You can type or use the **microphone**, listen to any answer with **text-to-speech (TTS)**, translate into **Brazilian Sign Language (VLibras)**, turn on **WCAG AAA High Contrast**, or request **Simplified Text**.\n\n' +
      'Try one of the suggestions below or ask your own question!',
    aiTtsPrefix: 'Transparency notice: text generated by generative artificial intelligence. ',
    announceTranscriptPrefix: 'Voice transcript captured: ',
    announceFeedbackUp: 'Positive feedback recorded. Thank you!',
    announceFeedbackDown:
      'Negative feedback recorded. On your next question, ED will adapt the explanation into a simpler format.',
    announceOpenVlibras:
      'Opening VLibras virtual sign language interpreter. Click any text to translate.',
    announceTranslateVlibras: 'Sending message to the VLibras virtual interpreter.',
    announceVoiceStopped: 'Voice dictation stopped.',
    announceVoiceStarted: 'Voice dictation started. You may speak.',
    announceNewChat: 'New conversation started with assistant ED.',
    announceAiResponse: 'New response from ED generated by generative AI.',
    announceBotResponse: 'New response from ED available.',
    focusRoleButton: 'button',
    focusRoleLink: 'link',
    focusStateOn: 'enabled',
    focusStateOff: 'disabled',
    suggestedPrompts: [
      {
        label: 'Library Hours (SL)',
        prompt: 'What are the opening hours and accessibility resources of the library in São Leopoldo?',
        category: 'Institutional',
      },
      {
        label: 'NAI Support (Libras / Braille)',
        prompt: 'How can I request a Libras interpreter or accessible materials at NAI in Porto Alegre?',
        category: 'Accessibility',
      },
      {
        label: 'Deep Dive: Map Scale',
        prompt: 'Explain cartographic map scale in Geography step by step',
        category: 'Study',
      },
      {
        label: 'Web Accessibility (WCAG)',
        prompt: 'What are the 4 principles of WCAG 2.1 in Computer Science?',
        category: 'Study',
      },
      {
        label: 'Captioned Videos',
        prompt: 'Recommend captioned educational videos about cartography and accessibility',
        category: 'Accessibility',
      },
      {
        label: 'Generative AI Tip',
        prompt: 'How to organize an inclusive study routine for university exams?',
        category: 'Generative AI',
      },
    ],
    aboutModal: {
      title: 'About ED — Inclusive Education with AI',
      closeAria: 'Close project information dialog',
      introBefore: '',
      introStrong1: 'RSS Edu AI Chatbot (ED)',
      introMiddle1: ' is an inclusive educational assistant with a hybrid architecture (verified institutional base + ',
      introStrong2: 'Gemini 3.5 Flash Lite',
      introMiddle2: '), built to promote autonomy for students with ',
      introStrong3: 'visual and hearing impairments',
      introAfter: ' in university environments.',
      pillarsHeading: 'Inclusion Features (WCAG 2.1 & AAA)',
      visualStrong: 'Visual Impairment:',
      visualTextBefore:
        ' speech synthesis (Web Speech TTS), voice dictation (STT), keyboard focus announcements (',
      visualTextMiddle: '), font scaling (90%–135%), and ',
      visualStrong2: 'WCAG AAA High Contrast',
      visualAfter: ' theme.',
      hearingStrong: 'Hearing Impairment:',
      hearingTextBefore: ' on-demand translation into ',
      hearingStrong2: 'Brazilian Sign Language (VLibras)',
      hearingTextMiddle: ', curated captioned educational videos, and ',
      hearingStrong3: 'Simplified Text',
      hearingAfter: ' mode.',
      transparencyStrong: 'AI Transparency:',
      transparencyText:
        ' every response generated by generative AI (Gemini 3.5 Flash Lite) displays an explicit visual, semantic (ARIA), and spoken audio disclosure.',
      recoveryStrong: 'Adaptive Recovery:',
      recoveryTextBefore: ' clicking ',
      recoveryEm: '👎 Not helpful',
      recoveryTextMiddle:
        ' instructs the engine to rephrase the explanation in simpler terms on the next interaction, without storing personal data (anonymous ',
      recoveryAfter: ' only).',
    },
  },
};
