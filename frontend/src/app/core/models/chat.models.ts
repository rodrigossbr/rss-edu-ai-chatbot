export type ThemeMode = 'dark' | 'light' | 'high-contrast';

export type ResponseSourceType = 'institutional' | 'generative' | 'system';

export type BackendConnectionMode = 'checking' | 'cloud-run' | 'local-demo';

export interface AccessibilityPreferencesState {
  readonly themeMode: ThemeMode;
  readonly fontScale: number;
  readonly voiceAnnouncements: boolean;
  readonly autoReadResponses: boolean;
  readonly ttsRate: number;
  readonly simplifiedMode: boolean;
}

export interface ChatMessage {
  readonly id: string;
  readonly role: 'user' | 'bot';
  readonly text: string;
  readonly intent?: string;
  readonly sourceType?: ResponseSourceType;
  readonly aiGenerated?: boolean;
  readonly simplified?: boolean;
  readonly recoveryApplied?: boolean;
  readonly userQuestionRef?: string;
  readonly feedbackGiven?: 'up' | 'down' | null;
  readonly timestamp: number;
}

export interface AskRequestPayload {
  readonly text: string;
  readonly session_id: number | null;
  readonly simplify: boolean;
  readonly last_messages: readonly { readonly role: 'user' | 'bot'; readonly text: string }[];
}

export interface AskResponsePayload {
  readonly answer: string;
  readonly intent: string;
  readonly source_type: ResponseSourceType;
  readonly ai_generated: boolean;
  readonly simplified: boolean;
  readonly recovery_applied: boolean;
}

export interface FeedbackRequestPayload {
  readonly session_id: number | null;
  readonly user_question: string;
  readonly bot_answer: string;
  readonly helpful: boolean;
  readonly detected_intent: string | null;
}

export interface HealthResponsePayload {
  readonly status: string;
  readonly service: string;
  readonly version: string;
  readonly gemini_enabled: boolean;
  readonly gemini_model: string;
  readonly knowledge_source: string;
}

export interface SuggestedPrompt {
  readonly label: string;
  readonly prompt: string;
  readonly category: 'Institucional' | 'Acessibilidade' | 'Conteúdo' | 'IA Generativa';
}
