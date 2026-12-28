import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  Injector,
  OnInit,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage, SuggestedPrompt } from '../../core/models/chat.models';
import { ChatbotApiService } from '../../core/services/chatbot-api/chatbot-api.service';
import { SpeechRecognitionService } from '../../core/services/speech-recognition/speech-recognition.service';
import { TtsService } from '../../core/services/tts/tts.service';
import { VlibrasService } from '../../core/services/vlibras/vlibras.service';
import { AccessibilityPreferencesStore } from '../../core/stores/accessibility-preferences/accessibility-preferences.store';
import { FocusTtsDirective } from '../../shared/directives/focus-tts/focus-tts.directive';
import { SafeMarkdownPipe } from '../../shared/pipes/safe-markdown/safe-markdown.pipe';

@Component({
  selector: 'app-chat-page',
  imports: [FormsModule, FocusTtsDirective, SafeMarkdownPipe],
  templateUrl: './chat-page.html',
  styleUrl: './chat-page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown.escape)': 'closeAboutModal()',
  },
})
export class ChatPageComponent implements OnInit {
  protected readonly prefs = inject(AccessibilityPreferencesStore);
  protected readonly api = inject(ChatbotApiService);
  protected readonly tts = inject(TtsService);
  protected readonly stt = inject(SpeechRecognitionService);
  protected readonly vlibras = inject(VlibrasService);

  protected readonly messages = signal<readonly ChatMessage[]>([this.createWelcomeMessage()]);
  protected readonly draftText = signal<string>('');
  protected readonly isSending = signal<boolean>(false);
  protected readonly liveAnnouncement = signal<string>('');
  protected readonly aboutModalOpen = signal<boolean>(false);

  protected readonly fontScalePercent = computed(() => Math.round(this.prefs.fontScale() * 100));
  protected readonly canSend = computed(() => this.draftText().trim().length > 0 && !this.isSending());

  protected readonly ttsRates: readonly number[] = [0.85, 1.0, 1.15, 1.4];

  protected readonly suggestedPrompts: readonly SuggestedPrompt[] = [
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
  ];

  private readonly injector = inject(Injector);
  private readonly feedRef = viewChild<ElementRef<HTMLElement>>('chatFeed');
  private messageCounter = 1;

  public constructor() {
    effect(() => {
      const spoken = this.stt.finalTranscript();
      if (spoken) {
        this.draftText.set(spoken);
        this.announce(`Transcrição por voz capturada: ${spoken}`);
      }
    });

    effect(() => {
      this.messages();
      this.isSending();
      this.scrollToBottom();
    });
  }

  public ngOnInit(): void {
    void this.vlibras.init();
    void this.api.initialize();
  }

  protected async onSubmit(): Promise<void> {
    const text = this.draftText().trim();
    if (!text || this.isSending()) {
      return;
    }

    this.draftText.set('');
    await this.sendPrompt(text, this.prefs.simplifiedMode());
  }

  protected async onSelectSuggestion(prompt: string): Promise<void> {
    if (this.isSending()) {
      return;
    }
    await this.sendPrompt(prompt, this.prefs.simplifiedMode());
  }

  protected async onSimplifyMessage(message: ChatMessage): Promise<void> {
    if (this.isSending()) {
      return;
    }
    const baseText = message.userQuestionRef ?? message.text;
    await this.sendPrompt(baseText, true);
  }

  protected async onFeedback(message: ChatMessage, helpful: boolean): Promise<void> {
    const feedbackValue: 'up' | 'down' = helpful ? 'up' : 'down';
    this.messages.update((items) =>
      items.map((item) => (item.id === message.id ? { ...item, feedbackGiven: feedbackValue } : item)),
    );

    await this.api.sendFeedback(
      message.userQuestionRef ?? message.text,
      message.text,
      helpful,
      message.intent ?? null,
    );

    this.announce(
      helpful
        ? 'Feedback positivo registrado. Obrigado!'
        : 'Feedback negativo registrado. Na próxima pergunta, o ED ajustará a explicação para um formato mais simples.',
    );
  }

  protected onToggleSpeakMessage(message: ChatMessage): void {
    if (this.tts.speaking() && this.tts.activeMessageId() === message.id) {
      this.tts.stop();
      return;
    }

    const prefix = message.aiGenerated
      ? 'Aviso de transparência: texto gerado por inteligência artificial generativa. '
      : '';
    this.tts.speak(`${prefix}${message.text}`, this.prefs.ttsRate(), message.id);
  }

  protected onOpenVlibras(): void {
    void this.vlibras.openWidget();
    this.announce('Abrindo painel do intérprete virtual VLibras. Clique em qualquer texto para traduzir.');
  }

  protected onTranslateLibras(element: HTMLElement | null, message: ChatMessage): void {
    void this.vlibras.translateElement(element, message.text);
    this.announce('Enviando mensagem para o intérprete virtual VLibras.');
  }

  protected onToggleVoiceInput(): void {
    this.tts.stop();
    this.stt.toggle();
    this.announce(
      this.stt.listening() ? 'Ditado por voz encerrado.' : 'Ditado por voz iniciado. Pode falar.',
    );
  }

  protected onNewConversation(): void {
    this.tts.stop();
    this.api.resetSession();
    this.messages.set([this.createWelcomeMessage()]);
    this.announce('Nova conversa iniciada com o assistente ED.');
  }

  protected openAboutModal(): void {
    this.aboutModalOpen.set(true);
  }

  protected closeAboutModal(): void {
    this.aboutModalOpen.set(false);
  }

  protected onRateChange(event: Event): void {
    const target = event.target as HTMLSelectElement | null;
    if (!target) {
      return;
    }
    const parsed = Number(target.value);
    if (!Number.isNaN(parsed)) {
      this.prefs.setTtsRate(parsed);
    }
  }

  private async sendPrompt(text: string, simplify: boolean): Promise<void> {
    const historySnapshot = this.messages()
      .slice(-6)
      .map((item) => ({ role: item.role, text: item.text }));

    const userMsg: ChatMessage = {
      id: this.nextId('user'),
      role: 'user',
      text,
      timestamp: Date.now(),
    };
    this.messages.update((items) => [...items, userMsg]);
    this.isSending.set(true);
    this.scrollToBottom();

    try {
      const response = await this.api.ask(text, simplify, historySnapshot);
      const botMsg: ChatMessage = {
        id: this.nextId('bot'),
        role: 'bot',
        text: response.answer,
        intent: response.intent,
        sourceType: response.source_type,
        aiGenerated: response.ai_generated,
        simplified: response.simplified,
        recoveryApplied: response.recovery_applied,
        userQuestionRef: text,
        feedbackGiven: null,
        timestamp: Date.now(),
      };

      this.messages.update((items) => [...items, botMsg]);
      this.announce(
        response.ai_generated
          ? 'Nova resposta do ED gerada por IA generativa.'
          : 'Nova resposta do ED disponível.',
      );

      if (this.prefs.autoReadResponses()) {
        this.onToggleSpeakMessage(botMsg);
      }
    } finally {
      this.isSending.set(false);
      this.scrollToBottom();
    }
  }

  private createWelcomeMessage(): ChatMessage {
    return {
      id: 'welcome-ed',
      role: 'bot',
      text:
        'Olá! Eu sou o **ED**, assistente educacional **inclusivo** desenvolvido para apoiar estudantes com **deficiência visual e auditiva**.\n\n' +
        'Você pode digitar ou usar o **microfone**, ouvir qualquer resposta com **leitura por voz (TTS)**, traduzir para **Libras (VLibras)**, ativar **Alto Contraste (WCAG AAA)** ou pedir **Texto Simplificado**.\n\n' +
        'Experimente uma das sugestões abaixo ou faça sua pergunta!',
      intent: 'saudacao',
      sourceType: 'system',
      aiGenerated: false,
      simplified: false,
      recoveryApplied: false,
      feedbackGiven: null,
      timestamp: Date.now(),
    };
  }

  private nextId(prefix: string): string {
    this.messageCounter += 1;
    return `${prefix}-${this.messageCounter}`;
  }

  private announce(message: string): void {
    this.liveAnnouncement.set('');
    queueMicrotask(() => {
      this.liveAnnouncement.set(message);
    });
  }

  private scrollToBottom(): void {
    afterNextRender(
      () => {
        const el = this.feedRef()?.nativeElement;
        if (!el) {
          return;
        }
        if (typeof el.scrollTo === 'function') {
          el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
        } else {
          el.scrollTop = el.scrollHeight;
        }
      },
      { injector: this.injector },
    );
  }
}
