import { Component } from '@angular/core';
import { MenuApp } from '../menu-app/menu-app';
import { MainApp } from '../main-app/main-app';

@Component({
  imports: [MenuApp,MainApp],
  selector: 'app-page-app',
  standalone: true,
  styleUrl: './page-app.css',
  templateUrl: './page-app.html',
})
export class PageApp {}
