import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../../app.config.tokens';
import { AssistantAnswerResponse } from '../model/AssistantAnswerResponse';
import { AssistantQuestionRequest } from '../model/AssistantQuestionRequest';

@Service()
export class AiAssistantService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/api/v1/system/assistant/questions`;

  /** POST /api/v1/system/assistant/questions — envia a pergunta (400 se vazia). */
  ask(question: string): Observable<AssistantAnswerResponse> {
    const body: AssistantQuestionRequest = { question: question.trim() };
    return this.http.post<AssistantAnswerResponse>(this.url, body);
  }
}
