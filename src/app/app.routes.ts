import { Routes } from '@angular/router';
import { AiAssistant } from './shared/components/ai-assistant/ai-assistant';
import { NewSystem } from './shared/components/new-system/new-system';
import { SearchSystem } from './shared/components/search-system/search-system';

export const routes: Routes = [
  { path: '', redirectTo: 'ai-assistant', pathMatch: 'full' },
  { path: 'ai-assistant', component: AiAssistant },
  { path: 'search-system', component: SearchSystem },
  { path: 'new-system', component: NewSystem },
  { path: '**', redirectTo: 'ai-assistant' },
];
