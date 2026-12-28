import { Routes } from '@angular/router';
import { ChatPageComponent } from './pages/chat-page/chat-page';

export const routes: Routes = [
  {
    path: '',
    component: ChatPageComponent,
    title: 'RSS Edu AI Chatbot — Assistente Educacional Inclusivo',
  },
  {
    path: '**',
    redirectTo: '',
  },
];
