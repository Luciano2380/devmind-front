import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../../app.config.tokens';
import { Page } from '../model/Page';
import { SearchSystemParams } from '../model/SearchSystemParams';
import { SystemResponse } from '../model/SystemResponse';

@Service()
export class SearchSystemService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/api/v1/systems`;

  /** GET /api/v1/systems — busca paginada filtrando por nome e/ou time. */
  searchSystem(params: SearchSystemParams = {}): Observable<Page<SystemResponse>> {
    let httpParams = new HttpParams();
    const name = params.name?.trim();
    const team = params.team?.trim();
    if (name) {
      httpParams = httpParams.set('name', name);
    }
    if (team) {
      httpParams = httpParams.set('team', team);
    }
    if (params.page !== undefined) {
      httpParams = httpParams.set('page', params.page);
    }
    if (params.size !== undefined) {
      httpParams = httpParams.set('size', params.size);
    }
    return this.http.get<Page<SystemResponse>>(this.url, { params: httpParams });
  }

  /** DELETE /api/v1/systems/{id} — remove o sistema (204; 404 se não existir). */
  deleteSystem(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${encodeURIComponent(id)}`);
  }
}
