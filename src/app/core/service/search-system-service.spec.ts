import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SearchSystemService } from './search-system-service';
import { API_URL } from '../../app.config.tokens';
import { Page } from '../model/Page';
import { SystemResponse } from '../model/SystemResponse';

describe('SearchSystemService', () => {
  let service: SearchSystemService;
  let httpMock: HttpTestingController;

  const url = 'http://api/api/v1/systems';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    });
    service = TestBed.inject(SearchSystemService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('searchSystem sem filtros faz GET sem query params', () => {
    service.searchSystem().subscribe();

    const req = httpMock.expectOne(url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.keys()).toEqual([]);
    req.flush({});
  });

  it('searchSystem envia filtros e paginação', () => {
    service.searchSystem({ name: ' pagamentos ', team: 'Squad', page: 0, size: 20 }).subscribe();

    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.method).toBe('GET');
    expect(req.request.params.get('name')).toBe('pagamentos');
    expect(req.request.params.get('team')).toBe('Squad');
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('20');
    req.flush({});
  });

  it('searchSystem ignora filtros vazios', () => {
    service.searchSystem({ name: '  ', team: '' }).subscribe();

    const req = httpMock.expectOne((r) => r.url === url);
    expect(req.request.params.has('name')).toBe(false);
    expect(req.request.params.has('team')).toBe(false);
    req.flush({});
  });

  it('searchSystem retorna a página da API', () => {
    const page: Page<SystemResponse> = {
      content: [
        {
          id: '1',
          name: 'Sistema',
          repositoryUrl: 'https://github.com/x/y',
          team: 'Time',
          type: null,
          docsUrls: [],
          description: null,
          filePath: null,
          createdAt: '2026-01-01T00:00:00Z',
        },
      ],
      totalPages: 1,
      totalElements: 1,
      size: 10,
      number: 0,
      numberOfElements: 1,
      first: true,
      last: true,
      empty: false,
    };
    let result: Page<SystemResponse> | undefined;
    service.searchSystem().subscribe((p) => (result = p));

    httpMock.expectOne(url).flush(page);
    expect(result).toEqual(page);
  });

  it('deleteSystem faz DELETE em /api/v1/systems/{id}', () => {
    let done = false;
    service.deleteSystem('abc 1').subscribe(() => (done = true));

    const req = httpMock.expectOne(`${url}/abc%201`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
    expect(done).toBe(true);
  });

  it('deleteSystem propaga 404', () => {
    let status = 0;
    service.deleteSystem('x').subscribe({ error: (e) => (status = e.status) });

    httpMock
      .expectOne(`${url}/x`)
      .flush(null, { status: 404, statusText: 'Not Found' });
    expect(status).toBe(404);
  });
});
