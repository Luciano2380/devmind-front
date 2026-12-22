import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-menu-app',
  standalone: true,
  styleUrl: './menu-app.css',
  templateUrl: './menu-app.html',
})
export class MenuApp {}
