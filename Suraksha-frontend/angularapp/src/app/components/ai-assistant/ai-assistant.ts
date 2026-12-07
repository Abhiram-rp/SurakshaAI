import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AiCitation, AiService } from '../../services/ai/ai-service';

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  citations?: AiCitation[];
  safetyNotice?: string | null;
}

@Component({
  selector: 'app-ai-assistant',
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-assistant.html',
  styleUrl: './ai-assistant.css',
})
export class AiAssistant {
  private readonly aiService = inject(AiService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  private readonly storageKey = 'suraksha-ai-thread';
  threadId = this.getOrCreateThreadId();
  draft = '';
  isSending = false;
  errorMessage = '';
  messages: ChatMessage[] = [{
    role: 'assistant',
    text: 'Hello. I can help staff find patient records, manage appointments, and answer questions from approved clinic references. What would you like to do?',
  }];

  send(): void {
    const message = this.draft.trim();
    if (!message || this.isSending) return;

    this.messages.push({ role: 'user', text: message });
    this.draft = '';
    this.errorMessage = '';
    this.isSending = true;

    this.aiService.chat({ message, thread_id: this.threadId }).subscribe({
      next: (response) => {
        this.threadId = response.thread_id;
        sessionStorage.setItem(this.storageKey, this.threadId);
        this.messages.push({
          role: 'assistant',
          text: response.answer,
          citations: response.citations,
          safetyNotice: response.safety_notice,
        });
        this.isSending = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        this.isSending = false;
        this.errorMessage = error?.error?.detail || 'The assistant could not connect. Check that the AI service is running.';
        this.cdr.markForCheck();
      },
    });
  }

  handleEnter(event: Event): void {
    const keyboardEvent = event as KeyboardEvent;
    if (keyboardEvent.shiftKey) return;
    keyboardEvent.preventDefault();
    this.send();
  }

  newConversation(): void {
    this.threadId = this.createThreadId();
    sessionStorage.setItem(this.storageKey, this.threadId);
    this.messages = [{
      role: 'assistant',
      text: 'New conversation started. How can I help with clinic operations?',
    }];
    this.errorMessage = '';
  }

  goHome(): void {
    this.router.navigate(['/']);
  }

  private getOrCreateThreadId(): string {
    const existing = sessionStorage.getItem(this.storageKey);
    if (existing) return existing;
    const created = this.createThreadId();
    sessionStorage.setItem(this.storageKey, created);
    return created;
  }

  private createThreadId(): string {
    return globalThis.crypto?.randomUUID?.() ?? `clinic-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
