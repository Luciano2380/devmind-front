import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../../app.config.tokens';
import { Page } from '../../../core/model/Page';
import { SystemResponse } from '../../../core/model/SystemResponse';
import { SearchSystem } from './search-system';

const url = 'http://api/api/v1/systems';

function system(id: string, extra: Partial<SystemResponse> = {}): SystemResponse {
  return {
    id,
    name: `Sistema ${id}`,
    repositoryUrl: `https://github.com/x/${id}`,
    team: 'Time A',
    type: 'WEB',
    docsUrls: ['https://docs/' + id],
    description: 'Descrição',
    filePath: null,
    createdAt: '2026-01-01T00:00:00Z',
    ...extra,
  };
}

function page(content: SystemResponse[], over: Partial<Page<SystemResponse>> = {}) {
  return {
    content,
    totalPages: 1,
    totalElements: content.length,
    size: 10,
    number: 0,
    numberOfElements: content.length,
    first: true,
    last: true,
    empty: content.length === 0,
    ...over,
  } as Page<SystemResponse>;
}

describe('SearchSystem', () => {
  let component: SearchSystem;
  let fixture: ComponentFixture<SearchSystem>;
  let http: HttpTestingController;
  let el: HTMLElement;

  const flushSearch = (body: Page<SystemResponse>) => {
    http.expectOne((r) => r.method === 'GET' && r.url === url).flush(body);
    fixture.detectChanges();
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SearchSystem],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: API_URL, useValue: 'http://api' },
      ],
    }).compileComponents();

    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SearchSystem);
    component = fixture.componentInstance;
    el = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('carrega e renderiza os sistemas ao iniciar', () => {
    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('page')).toBe('0');
    expect(req.request.params.get('size')).toBe('10');
    req.flush(page([system('1'), system('2', { type: null, docsUrls: [], description: null, filePath: '/f' })]));
    fixture.detectChanges();

    const rows = el.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Sistema 1');
    expect(rows[0].querySelector('.tag')?.textContent).toContain('Web');
    expect(rows[1].querySelector('.file-icon')).toBeTruthy();
    expect(el.querySelector('#result-count')?.textContent).toContain('Mostrando 1–2 de 2 sistemas');
  });

  it('mostra estado vazio', () => {
    flushSearch(page([]));
    expect(el.querySelector('.empty')?.textContent).toContain('Nenhum sistema encontrado');
  });

  it('mostra erro quando a carga falha', () => {
    http.expectOne((r) => r.url === url).flush(null, { status: 500, statusText: 'Erro' });
    fixture.detectChanges();
    expect(el.querySelector('.feedback.failure')?.textContent).toContain('Não foi possível carregar');
  });

  it('pesquisa com filtros voltando à página 0', () => {
    flushSearch(page([system('1')]));
    component.filterForm.setValue({ name: 'abc', team: 'Time' });
    component.search();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('name')).toBe('abc');
    expect(req.request.params.get('team')).toBe('Time');
    expect(req.request.params.get('page')).toBe('0');
    req.flush(page([]));
  });

  it('limpar zera filtros e recarrega', () => {
    flushSearch(page([system('1')]));
    component.filterForm.setValue({ name: 'abc', team: 'Time' });
    component.clear();

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.has('name')).toBe(false);
    expect(req.request.params.has('team')).toBe(false);
    req.flush(page([]));
  });

  it('navega entre páginas mantendo os filtros aplicados', () => {
    flushSearch(page([system('1')], { totalPages: 3, totalElements: 25, last: false }));
    component.filterForm.patchValue({ name: 'digitado' }); // não aplicado
    component.goTo(1);

    const req = http.expectOne((r) => r.url === url);
    expect(req.request.params.get('page')).toBe('1');
    expect(req.request.params.has('name')).toBe(false);
    req.flush(page([system('11')], { number: 1, totalPages: 3, totalElements: 25, first: false, last: false }));
    fixture.detectChanges();
    expect(el.querySelector('.pagination .active')?.textContent).toContain('2');
    expect(el.querySelector('#result-count')?.textContent).toContain('Mostrando 11–11 de 25 sistemas');
  });

  it('exclui após confirmação e recarrega', () => {
    flushSearch(page([system('1')]));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.delete(system('1'));

    const del = http.expectOne(`${url}/1`);
    expect(del.request.method).toBe('DELETE');
    del.flush(null, { status: 204, statusText: 'No Content' });
    flushSearch(page([]));
  });

  it('volta uma página quando a última página fica vazia', () => {
    flushSearch(page([system('11')], { number: 1, totalPages: 2, totalElements: 11, first: false, last: true }));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.delete(system('11'));

    http.expectOne(`${url}/11`).flush(null, { status: 204, statusText: 'No Content' });
    const req = http.expectOne((r) => r.method === 'GET' && r.url === url);
    expect(req.request.params.get('page')).toBe('0');
    req.flush(page([system('1')]));
  });

  it('não exclui se o usuário cancelar', () => {
    flushSearch(page([system('1')]));
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.delete(system('1'));
    http.expectNone(`${url}/1`);
  });

  it('mostra erro se a exclusão falhar', () => {
    flushSearch(page([system('1')]));
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.delete(system('1'));
    http.expectOne(`${url}/1`).flush(null, { status: 404, statusText: 'Not Found' });
    fixture.detectChanges();
    expect(el.querySelector('.feedback.failure')?.textContent).toContain('Não foi possível excluir');
  });
});
