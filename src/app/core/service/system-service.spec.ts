import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SystemService } from './system-service';
import { API_URL } from '../../app.config.tokens';

describe('SystemService', () => {
  let service: SystemService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    });
    service = TestBed.inject(SystemService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('saveSystem envia multipart para POST /api/v1/systems', () => {
    const file = new File(['conteudo'], 'doc.txt', { type: 'text/plain' });
    service
      .saveSystem(
        {
          name: 'Sistema',
          repo: 'https://github.com/x/y',
          team: 'Time',
          type: 'WEB',
          docs: ['https://a.com', ' https://b.com ', ''],
        },
        file,
      )
      .subscribe();

    const req = httpMock.expectOne('http://api/api/v1/systems');
    expect(req.request.method).toBe('POST');
    const body = req.request.body as FormData;
    expect(body.get('name')).toBe('Sistema');
    expect(body.get('type')).toBe('WEB');
    expect(body.has('description')).toBe(false);
    expect(body.getAll('docs')).toEqual(['https://a.com', 'https://b.com']);
    expect((body.get('file') as File).name).toBe('doc.txt');
    req.flush({});
  });
});
