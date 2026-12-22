import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AiAssistant } from './ai-assistant';
import { API_URL } from '../../../app.config.tokens';

describe('AiAssistant', () => {
  let component: AiAssistant;
  let fixture: ComponentFixture<AiAssistant>;
  let httpMock: HttpTestingController;

  const url = 'http://api/api/v1/system/assistant/questions';

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AiAssistant],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AiAssistant);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('não envia pergunta vazia', () => {
    component.form.setValue({ question: '   ' });
    component.ask();
    httpMock.expectNone(url);
  });

  it('exibe a resposta da API', () => {
    component.form.setValue({ question: 'Quem?' });
    component.ask();
    httpMock.expectOne(url).flush({ question: 'Quem?', answer: 'O time X.' });
    expect(component.answer()).toBe('O time X.');
    expect(component.loading()).toBe(false);
  });

  it('exibe erro quando a API falha', () => {
    component.form.setValue({ question: 'Quem?' });
    component.ask();
    httpMock.expectOne(url).flush(null, { status: 500, statusText: 'Error' });
    expect(component.error()).toBeTruthy();
    expect(component.answer()).toBe('');
  });

  it('clear limpa pergunta, resposta e erro', () => {
    component.form.setValue({ question: 'Quem?' });
    component.answer.set('algo');
    component.clear();
    expect(component.form.getRawValue().question).toBe('');
    expect(component.answer()).toBe('');
  });
});
