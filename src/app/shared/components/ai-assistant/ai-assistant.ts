import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { AiAssistantService } from '../../../core/service/ai-assistant-service';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-ai-assistant',
  styleUrl: './ai-assistant.css',
  templateUrl: './ai-assistant.html',
})
export class AiAssistant {
  private readonly fb = inject(FormBuilder);
  private readonly assistantService = inject(AiAssistantService);

  readonly form = this.fb.nonNullable.group({
    question: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  readonly answer = signal('');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  ask(): void {
    if (this.form.invalid || this.loading()) {
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.assistantService
      .ask(this.form.getRawValue().question)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (response) => this.answer.set(response.answer),
        error: () => {
          this.answer.set('');
          this.error.set('Não foi possível obter a resposta do assistente. Tente novamente.');
        },
      });
  }

  clear(): void {
    this.form.reset();
    this.answer.set('');
    this.error.set(null);
  }
}
