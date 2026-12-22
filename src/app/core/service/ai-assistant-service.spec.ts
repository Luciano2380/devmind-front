import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AiAssistantService } from './ai-assistant-service';
import { API_URL } from '../../app.config.tokens';

describe('AiAssistantService', () => {
  let service: AiAssistantService;
  let httpMock: HttpTestingController;

  const url = 'http://api/api/v1/system/assistant/questions';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    });
    service = TestBed.inject(AiAssistantService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('ask faz POST com a pergunta e retorna a resposta', () => {
    let result: unknown;
    service.ask('  Quem cuida de pagamentos? ').subscribe((r) => (result = r));

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ question: 'Quem cuida de pagamentos?' });
    const response = { question: 'Quem cuida de pagamentos?', answer: 'O time X.' };
    req.flush(response);
    expect(result).toEqual(response);
  });

  it('ask propaga 400', () => {
    let status = 0;
    service.ask('').subscribe({ error: (e) => (status = e.status) });

    httpMock.expectOne(url).flush(null, { status: 400, statusText: 'Bad Request' });
    expect(status).toBe(400);
  });
});
