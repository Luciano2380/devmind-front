# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Visão geral

`devmind-front` é o frontend do DevMind: uma SPA Angular 22 (standalone components, sem NgModules) para explorar/cadastrar sistemas (tipos `MOBILE`, `WEB`, `BACK`) e conversar com um assistente de IA. Descrição, objetivo, funcionalidades e estrutura de pastas também estão no `README.md`; mantenha os dois alinhados. Usa Tailwind CSS v4 (via `@tailwindcss/postcss`), Vitest + jsdom para testes e TypeScript 6. A UI e os textos estão em português.

> Nota: o `/home/luciano/CLAUDE.md` (pasta pai) descreve um projeto Spring Boot/Java e **não se aplica** a este repositório.

## Comandos

```bash
npm start                 # ng serve → http://localhost:4200 (config development)
npm run build             # ng build (production, saída em dist/)
npm run watch             # build contínuo em development
npm test                  # ng test (builder @angular/build:unit-test, Vitest); use `npm test -- --watch=false` para rodar uma vez (CI/LLMs)
ng test --include='**/ai-assistant.spec.ts'   # roda um único arquivo de teste
ng generate component shared/components/<nome>  # scaffolding
npx prettier --write <arquivos>                 # formatação (printWidth 100, singleQuote; HTML usa parser angular)
```

Em desenvolvimento, o `ng serve` usa `proxy.conf.json` (`/api` → `http://localhost:8082`) para evitar CORS; `environment.development.ts` tem `apiUrl` vazio e `environment.ts` (produção) usa `http://localhost:8082`; o build de desenvolvimento troca um pelo outro via `fileReplacements`. Reinicie o `npm start` ao alterar o proxy.

Não há lint configurado. Há budgets no build de produção (initial 500kB warn / 1MB error; estilo por componente 4kB warn / 8kB error).

## Arquitetura

- Bootstrap: `src/main.ts` → `App` (`app.ts`) → renderiza apenas `<app-page-app>`. Providers globais em `app.config.ts`: `provideRouter`, `provideHttpClient(withFetch())`, listeners globais de erro e o token `API_URL` (definido em `app.config.tokens.ts`, valor vindo de `environments/environment*.ts`).
- Shell de layout: `PageApp` compõe `MenuApp` (sidebar) + `MainApp` (`<main>` com `<router-outlet>`). Páginas são renderizadas dentro de `MainApp`.
- Rotas (`app.routes.ts`, sem lazy loading): `ai-assistant` → `AiAssistant`; `search-system` → `SearchSystem`; `new-system` → `NewSystem`; `''` e `**` redirecionam para `ai-assistant`. As páginas-rota também ficam em `src/app/shared/components/` (junto com os componentes de layout), e não em uma pasta `features/`.
- Camada de dados em `src/app/core/`:
  - `model/`: interfaces/DTOs espelhando o backend (`SystemResponse`, `Page`, `AssistantQuestionRequest`, `AssistantAnswerResponse`…), além de `enum/` e `constants/`. Arquivos nomeados em PascalCase.
  - `service/`: serviços decorados com `@Service()` que usam `inject(HttpClient)` e `${inject(API_URL)}/api/v1/...`, retornando `Observable`:
    - `SystemService.saveSystem` → `POST /api/v1/systems` (multipart/FormData).
    - `SearchSystemService.searchSystem` / `deleteSystem` → `GET`/`DELETE /api/v1/systems`.
    - `AiAssistantService.ask` → `POST /api/v1/system/assistant/questions` (`{ question }` → `{ question, answer }`).
  - O contrato da API pode ser consultado em `http://localhost:8082/v3/api-docs` (o Swagger UI é só uma SPA).
- Padrão dos componentes que consomem a API: formulários reativos (`FormBuilder.nonNullable`), estado em `signal`s (`loading`, `error`, dados), `finalize` para limpar `loading` e mensagens de erro em português exibidas com `.feedback.failure`.
- Testes de serviços usam `provideHttpClient()` + `provideHttpClientTesting()` + `{ provide: API_URL, useValue: 'http://api' }` e `HttpTestingController`; os de componentes fornecem os mesmos providers.
- Seletores dos componentes seguem o padrão `app-<nome>` e os arquivos não usam sufixo `.component` (ex.: `ai-assistant.ts`, classe `AiAssistant`).

## Estilos

- Os estilos globais ficam em `src/styles.css`: importa Tailwind, define tokens em variáveis CSS (`--blue`, `--ink`, `--muted`, `--line`, `--radius`…) e classes utilitárias compartilhadas de design próprio (`.sidebar`, `.nav`, `.panel`, `.form-grid`, `.field`, `.btn-primary/-outline/-green/-soft`, `.dropzone`, `.page-head`). Reutilize essas classes/variáveis antes de criar CSS novo; CSS específico de página vai no `.css` do componente.
- Ícones e ilustrações são SVGs em `public/assets/icons` e `public/assets/illustrations`, referenciados nos templates como `assets/...`. Os ícones são colorizados com `filter` no CSS.
