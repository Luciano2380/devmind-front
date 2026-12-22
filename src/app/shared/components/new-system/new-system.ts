import { CommonModule } from '@angular/common';
import { Component, computed, ElementRef, inject, signal, viewChild } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { SystemTypeEnum } from '../../../core/model/enum/SystemTypeEnum';
import { SystemTypeLabels } from '../../../core/model/constants/SystemTypeLabels';
import { System } from '../../../core/model/System';
import { SystemService } from '../../../core/service/system-service';


@Component({
  imports: [CommonModule, ReactiveFormsModule],
  standalone: true,
  selector: 'app-new-system',
  styleUrl: './new-system.css',
  templateUrl: './new-system.html',
})
export class NewSystem {

  private readonly fb = inject(FormBuilder)
  private readonly systemService = inject(SystemService);
  private readonly fileInput = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  saving = signal(false);
  feedback = signal<{ type: 'success' | 'error'; message: string } | null>(null);

  system: System = {};
  docFile? = signal<File | null>(null);
  nameFile = signal<string>('');
  readonly fileExtension = computed(() => {
    const name = this.nameFile();
    const i = name.lastIndexOf('.');
    return i >= 0 ? name.slice(i + 1).toUpperCase() : 'ARQ';
  });
  
  


  readonly systemOptions = (Object.values(SystemTypeEnum) as SystemTypeEnum[]).map((value) => ({
    value,
    label: SystemTypeLabels[value],
  }));

  readonly systemForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    repo: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
    team: ['', [Validators.required, Validators.minLength(3)]],
    type: [null as SystemTypeEnum | null, [Validators.required]],
    docs: [''],
    description: [''],
    docFile: [null as File | null],
  });


  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.docFile?.set(file)
    this.nameFile.set(file ? file.name : '');
   
    
  }

  removeFile(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.docFile?.set(null);
    this.nameFile.set('');
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }

  save() {
    if (this.saving()) {
      return;
    }
    if(this.systemForm.invalid){
      this.systemForm.markAllAsTouched();
      return;
    }
    const value = this.systemForm.getRawValue();
    this.system = {
      name: value.name!.trim(),
      repo: value.repo!.trim(),
      team: value.team!.trim(),
      type: value.type!,
      docs: value.docs ? value.docs.split(',') : undefined,
      description: value.description?.trim() || undefined,
    };

    this.saving.set(true);
    this.feedback.set(null);
    this.systemService
      .saveSystem(this.system, this.docFile?.())
      .pipe(finalize(() => this.saving.set(false)))
      .subscribe({
        next: (response) => {
          this.feedback.set({
            type: 'success',
            message: `Sistema "${response.name}" cadastrado com sucesso.`,
          });
          this.resetForm();
        },
        error: (err: HttpErrorResponse) => {
          const detail = typeof err.error === 'object' ? err.error?.message : null;
          this.feedback.set({
            type: 'error',
            message:
              err.status === 0
                ? 'Não foi possível conectar à API. Tente novamente.'
                : detail || 'Não foi possível cadastrar o sistema. Verifique os dados e tente novamente.',
          });
        },
      });
  }

  resetForm(): void {
    this.systemForm.reset();
    this.system = {};
    this.docFile?.set(null);
    this.nameFile.set('');
    const input = this.fileInput()?.nativeElement;
    if (input) {
      input.value = '';
    }
  }
}
