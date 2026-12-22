import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { System } from '../model/System';
import { SystemResponse } from '../model/SystemResponse';
import { API_URL } from '../../app.config.tokens';

@Service()
export class SystemService {
  private readonly http = inject(HttpClient);
  private readonly url = `${inject(API_URL)}/api/v1/systems`;

  saveSystem(system: System, file?: File | null): Observable<SystemResponse> {
    const formData = new FormData();
    formData.append('name', system.name ?? '');
    formData.append('repo', system.repo ?? '');
    formData.append('team', system.team ?? '');
    if (system.type) {
      formData.append('type', system.type);
    }
    if (system.description) {
      formData.append('description', system.description);
    }
    system.docs
      ?.map((doc) => doc.trim())
      .filter((doc) => doc.length > 0)
      .forEach((doc) => formData.append('docs', doc));
    if (file) {
      formData.append('file', file, file.name);
    }
    return this.http.post<SystemResponse>(this.url, formData);
  }
}
