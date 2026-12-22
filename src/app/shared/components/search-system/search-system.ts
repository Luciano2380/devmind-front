import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { SystemTypeLabels } from '../../../core/model/constants/SystemTypeLabels';
import { SystemTypeEnum } from '../../../core/model/enum/SystemTypeEnum';
import { Page } from '../../../core/model/Page';
import { SystemResponse } from '../../../core/model/SystemResponse';
import { SearchSystemService } from '../../../core/service/search-system-service';

const PAGE_SIZE = 10;

@Component({
  imports: [RouterLink, ReactiveFormsModule],
  selector: 'app-search-system',
  styleUrl: './search-system.css',
  templateUrl: './search-system.html',
})
export class SearchSystem implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly searchService = inject(SearchSystemService);

  readonly filterForm = this.fb.nonNullable.group({ name: '', team: '' });

  readonly page = signal<Page<SystemResponse> | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly deletingId = signal<string | null>(null);

  readonly systems = computed(() => this.page()?.content ?? []);
  readonly pages = computed(() =>
    Array.from({ length: this.page()?.totalPages ?? 0 }, (_, i) => i),
  );
  readonly summary = computed(() => {
    const p = this.page();
    if (!p || p.totalElements === 0) {
      return 'Nenhum sistema encontrado';
    }
    const from = p.number * p.size + 1;
    const to = from + p.numberOfElements - 1;
    return `Mostrando ${from}–${to} de ${p.totalElements} sistemas`;
  });

  /** Filtros aplicados na última busca (a paginação não usa o que está apenas digitado). */
  private applied = { name: '', team: '' };

  ngOnInit(): void {
    this.search();
  }

  search(): void {
    this.applied = this.filterForm.getRawValue();
    this.load(0);
  }

  clear(): void {
    this.filterForm.reset();
    this.search();
  }

  goTo(pageNumber: number): void {
    const p = this.page();
    if (this.loading() || !p || pageNumber < 0 || pageNumber >= p.totalPages) {
      return;
    }
    this.load(pageNumber);
  }

  delete(system: SystemResponse): void {
    if (!system.id || this.deletingId()) {
      return;
    }
    if (!window.confirm(`Excluir o sistema "${system.name}"?`)) {
      return;
    }
    this.deletingId.set(system.id);
    this.error.set(null);
    this.searchService
      .deleteSystem(system.id)
      .pipe(finalize(() => this.deletingId.set(null)))
      .subscribe({
        next: () => {
          const p = this.page();
          const emptied = !!p && p.numberOfElements === 1 && !p.first;
          this.load(emptied ? p.number - 1 : (p?.number ?? 0));
        },
        error: () => this.error.set('Não foi possível excluir o sistema. Tente novamente.'),
      });
  }

  typeLabel(type: string | null): string {
    return type ? (SystemTypeLabels[type as SystemTypeEnum] ?? type) : '—';
  }

  private load(pageNumber: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.searchService
      .searchSystem({ ...this.applied, page: pageNumber, size: PAGE_SIZE })
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: (page) => this.page.set(page),
        error: () => {
          this.page.set(null);
          this.error.set('Não foi possível carregar os sistemas. Tente novamente.');
        },
      });
  }
}
