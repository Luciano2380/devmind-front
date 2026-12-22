import { Component, signal } from '@angular/core';
import { PageApp } from './shared/components/page-app/page-app';

@Component({
  imports: [PageApp],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('devmind-front');
}
