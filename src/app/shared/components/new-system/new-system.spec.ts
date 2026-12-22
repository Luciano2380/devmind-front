import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { NewSystem } from './new-system';
import { API_URL } from '../../../app.config.tokens';
import { SystemTypeEnum } from '../../../core/model/enum/SystemTypeEnum';

describe('NewSystem', () => {
  let component: NewSystem;
  let fixture: ComponentFixture<NewSystem>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NewSystem],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(NewSystem);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
    await fixture.whenStable();
  });

  afterEach(() => httpMock.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('não chama a API quando o formulário é inválido', () => {
    component.save();
    httpMock.expectNone('http://api/api/v1/systems');
  });

  it('envia o cadastro e limpa o formulário em caso de sucesso', () => {
    component.systemForm.setValue({
      name: 'Sistema',
      repo: 'https://github.com/x/y',
      team: 'Time',
      type: SystemTypeEnum.WEB,
      docs: 'https://a.com,https://b.com',
      description: '',
      docFile: null,
    });
    component.save();
    expect(component.saving()).toBe(true);

    const req = httpMock.expectOne('http://api/api/v1/systems');
    expect((req.request.body as FormData).getAll('docs')).toEqual(['https://a.com', 'https://b.com']);
    req.flush({ name: 'Sistema' }, { status: 201, statusText: 'Created' });

    expect(component.saving()).toBe(false);
    expect(component.feedback()?.type).toBe('success');
    expect(component.systemForm.value.name).toBeNull();
  });

  it('mostra erro quando a API falha', () => {
    component.systemForm.patchValue({
      name: 'Sistema',
      repo: 'https://github.com/x/y',
      team: 'Time',
      type: SystemTypeEnum.WEB,
    });
    component.save();
    httpMock
      .expectOne('http://api/api/v1/systems')
      .flush({}, { status: 400, statusText: 'Bad Request' });

    expect(component.saving()).toBe(false);
    expect(component.feedback()?.type).toBe('error');
    expect(component.systemForm.value.name).toBe('Sistema');
  });
});
