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
import { I18nService } from '../../core/i18n/i18n.service';
import { ChatMessage } from '../../core/models/chat.models';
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
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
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
  protected readonly suggestedPrompts = computed(() => this.t().suggestedPrompts);

  protected readonly ttsRates: readonly number[] = [0.85, 1.0, 1.15, 1.4];

  private readonly injector = inject(Injector);
  private readonly feedRef = viewChild<ElementRef<HTMLElement>>('chatFeed');
  private messageCounter = 1;

  public constructor() {
    effect(() => {
      const welcomeText = this.t().welcomeText;
      this.messages.update((items) =>
        items.map((item) => (item.id === 'welcome-ed' ? { ...item, text: welcomeText } : item)),
      );
    });

    effect(() => {
      const spoken = this.stt.finalTranscript();
      if (spoken) {
        this.draftText.set(spoken);
        this.announce(`${this.t().announceTranscriptPrefix}${spoken}`);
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

    const dict = this.t();
    this.announce(helpful ? dict.announceFeedbackUp : dict.announceFeedbackDown);
  }

  protected onToggleSpeakMessage(message: ChatMessage): void {
    if (this.tts.speaking() && this.tts.activeMessageId() === message.id) {
      this.tts.stop();
      return;
    }

    const prefix = message.aiGenerated ? this.t().aiTtsPrefix : '';
    this.tts.speak(`${prefix}${message.text}`, this.prefs.ttsRate(), message.id, this.i18n.speechLang());
  }

  protected onOpenVlibras(): void {
    void this.vlibras.openWidget();
    this.announce(this.t().announceOpenVlibras);
  }

  protected onTranslateLibras(element: HTMLElement | null, message: ChatMessage): void {
    void this.vlibras.translateElement(element, message.text);
    this.announce(this.t().announceTranslateVlibras);
  }

  protected onToggleVoiceInput(): void {
    this.tts.stop();
    const wasListening = this.stt.listening();
    this.stt.toggle(this.i18n.speechLang());
    const dict = this.t();
    this.announce(wasListening ? dict.announceVoiceStopped : dict.announceVoiceStarted);
  }

  protected onNewConversation(): void {
    this.tts.stop();
    this.api.resetSession();
    this.messages.set([this.createWelcomeMessage()]);
    this.announce(this.t().announceNewChat);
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
      const dict = this.t();
      this.announce(response.ai_generated ? dict.announceAiResponse : dict.announceBotResponse);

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
      text: this.t().welcomeText,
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
