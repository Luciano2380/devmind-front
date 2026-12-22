# DevmindFront

Este projeto foi gerado com o [Angular CLI](https://github.com/angular/angular-cli) versão 22.2.5.

## Sobre o projeto

O **DevMind** é um catálogo técnico de sistemas com um assistente de IA. O `devmind-front` é o frontend: uma SPA em Angular 22 (standalone components, sem NgModules), estilizada com Tailwind CSS v4, testada com Vitest + jsdom e escrita em TypeScript 6. A interface e os textos estão em português.

### Objetivo

Centralizar o conhecimento sobre os sistemas da organização (repositório, time responsável, tipo, documentação e arquivos) e permitir consultá-lo de forma rápida, tanto por busca com filtros quanto por perguntas em linguagem natural ao assistente.

### Funcionalidades

- **Assistente DevMind** (`/ai-assistant`, página inicial): faz perguntas em linguagem natural e recebe respostas com base nos sistemas cadastrados.
- **Explorar sistemas** (`/search-system`): lista paginada com filtro por nome e por time, links para repositório e documentação, e exclusão de sistemas.
- **Cadastrar sistema** (`/new-system`): registra um sistema com nome, repositório, time, tipo (`MOBILE`, `WEB` ou `BACK`), descrição, links de documentação e um arquivo opcional.

## Arquitetura

Visão geral do front e do back (`devmind-back`): a SPA chama a API em `/api`, e o backend usa Redis (cache da busca), MongoDB Atlas Local (sistemas e vetores), o diretório de uploads e o Ollama (LLM e embeddings).

![Arquitetura do DevMind: front Angular e back Spring Boot](docs/devmind-front-back-Arquitetura.png)

## Estrutura do projeto

Os componentes seguem o padrão `app-<nome>`, sem sufixo `.component` (ex.: `ai-assistant.ts`, classe `AiAssistant`); as páginas-rota ficam em `shared/components/`, junto com os componentes de layout.

```text
devmind-front/
├── docs/                       # diagrama de arquitetura
├── public/assets/
│   ├── icons/                  # ícones SVG (colorizados via CSS)
│   └── illustrations/          # ilustrações SVG
├── src/
│   ├── environments/           # apiUrl por ambiente (environment*.ts)
│   ├── app/
│   │   ├── app.ts / app.html   # componente raiz (renderiza <app-page-app>)
│   │   ├── app.config.ts       # providers globais (router, HttpClient, API_URL)
│   │   ├── app.config.tokens.ts# token API_URL
│   │   ├── app.routes.ts       # rotas
│   │   ├── core/
│   │   │   ├── model/          # DTOs, enums e constantes
│   │   │   └── service/        # serviços HTTP (AiAssistant, System, SearchSystem)
│   │   └── shared/components/
│   │       ├── page-app/       # shell de layout
│   │       ├── menu-app/       # sidebar
│   │       ├── main-app/       # <main> com <router-outlet>
│   │       ├── ai-assistant/   # página do assistente
│   │       ├── search-system/  # página de busca
│   │       └── new-system/     # página de cadastro
│   ├── styles.css              # Tailwind, tokens CSS e classes compartilhadas
│   ├── index.html
│   └── main.ts                 # bootstrap
├── proxy.conf.json             # proxy de /api para o backend (dev)
├── angular.json
└── package.json
```


## Pré-requisitos

- [Node.js](https://nodejs.org/) e npm (o projeto usa `npm@11`)
- O backend do DevMind (Spring Boot) rodando em `http://localhost:8082`, que expõe os endpoints `/api/v1/...` usados pela aplicação

Instale as dependências com:

```bash
npm install
```

## Servidor de desenvolvimento

Para iniciar o servidor de desenvolvimento local, execute:

```bash
ng serve
```

Com o servidor em execução, abra o navegador e acesse `http://localhost:4200/`. A aplicação será recarregada automaticamente sempre que você modificar qualquer um dos arquivos de código-fonte.

Em desenvolvimento, o servidor faz proxy de `/api` para `http://localhost:8082` (veja `proxy.conf.json`), portanto não é necessário configurar CORS. Reinicie o servidor após alterar o proxy.

## Variáveis de ambiente

A URL do backend é configurada em `src/environments/`:

| Arquivo                      | Usado em               | `apiUrl`                |
| ---------------------------- | ---------------------- | ----------------------- |
| `environment.development.ts` | `ng serve` / `ng build --configuration development` | vazio (usa o proxy) |
| `environment.ts`             | build de produção      | `http://localhost:8082` |

O valor é injetado por meio do token `API_URL` (`src/app/app.config.tokens.ts`). Altere o `environment.ts` para apontar o build de produção para o seu backend.

## Exemplos de uso da API

Os serviços em `src/app/core/service/` chamam o backend usando `HttpClient`:

| Serviço                            | Endpoint                                  |
| ---------------------------------- | ----------------------------------------- |
| `SystemService.saveSystem`         | `POST /api/v1/systems` (multipart)        |
| `SearchSystemService.searchSystem` | `GET /api/v1/systems`                     |
| `SearchSystemService.deleteSystem` | `DELETE /api/v1/systems/{id}`             |
| `AiAssistantService.ask`           | `POST /api/v1/system/assistant/questions` |

Perguntando ao assistente de IA (a mesma requisição feita pela página `/ai-assistant`):

```ts
private readonly assistant = inject(AiAssistantService);

this.assistant.ask('Qual time é responsável pelo sistema de pagamentos?').subscribe((res) => {
  console.log(res.answer); // { question: string, answer: string }
});
```

Ou diretamente no backend (uma pergunta vazia retorna `400`):

```bash
curl -X POST http://localhost:8082/api/v1/system/assistant/questions \
  -H 'Content-Type: application/json' \
  -d '{"question": "Qual time é responsável pelo sistema de pagamentos?"}'
```

O contrato completo da API está disponível em `http://localhost:8082/v3/api-docs` (Swagger UI em `/swagger-ui/index.html`).

## Geração de código (scaffolding)

O Angular CLI inclui ferramentas poderosas de geração de código. Para gerar um novo componente, execute:

```bash
ng generate component component-name
```

Para ver a lista completa de schematics disponíveis (como `components`, `directives` ou `pipes`), execute:

```bash
ng generate --help
```

## Build

Para fazer o build do projeto, execute:

```bash
ng build
```

Isso compilará o projeto e armazenará os artefatos de build no diretório `dist/`. Por padrão, o build de produção é otimizado para desempenho e velocidade e possui budgets (bundle inicial: aviso em 500kB e erro em 1MB; estilo por componente: aviso em 4kB e erro em 8kB). Não há lint configurado.

Os scripts do `package.json` equivalem aos comandos do `ng`: `npm start` (`ng serve`), `npm run build`, `npm run watch` (build contínuo em development) e `npm test`.

## Executando os testes unitários

Para executar os testes unitários com o executor de testes [Vitest](https://vitest.dev/), use o seguinte comando:

```bash
ng test
```

Para executar uma única vez, sem modo watch (útil em CI):

```bash
ng test --watch=false
```

Para executar um único arquivo de teste:

```bash
ng test --include='**/ai-assistant.spec.ts'
```

## Executando os testes end-to-end

Para testes end-to-end (e2e), execute:

```bash
ng e2e
```

O Angular CLI não vem com um framework de testes end-to-end por padrão. Você pode escolher o que melhor se adequar às suas necessidades.

## Recursos adicionais

Para mais informações sobre o uso do Angular CLI, incluindo referências detalhadas de comandos, acesse a página [Visão geral e referência de comandos do Angular CLI](https://angular.dev/tools/cli).

## Prompt para build e execução por uma LLM

Copie o prompt abaixo e entregue a qualquer LLM com acesso a um terminal na raiz do projeto:

```text
Você está na raiz do projeto `devmind-front` (SPA Angular 22, npm). Faça o build e suba a aplicação seguindo estes passos, executando os comandos de fato e reportando a saída:

1. Verifique os pré-requisitos: `node -v` e `npm -v` (Node.js compatível com Angular 22 e npm 11). Se faltar algo, informe e pare.
2. Instale as dependências: `npm install`.
3. Backend: a aplicação espera o backend DevMind em http://localhost:8082. Verifique com `curl -s -o /dev/null -w "%{http_code}" http://localhost:8082/v3/api-docs`. Se não responder, avise que o backend precisa estar rodando (a UI sobe, mas as chamadas a /api/v1/... falharão). Não tente inventar ou criar um backend.
4. Rode os testes: `npm test -- --watch=false` e informe o resultado.
5. Gere o build de produção: `npm run build`. A saída vai para `dist/`. Avisos de budget são aceitáveis; erros não. Se falhar, corrija a causa e repita.
6. Suba o servidor de desenvolvimento em segundo plano: `npm start` (ng serve em http://localhost:4200, com proxy de /api para http://localhost:8082 definido em `proxy.conf.json`). Aguarde a mensagem "Local: http://localhost:4200/".
7. Valide: `curl -s -o /dev/null -w "%{http_code}" http://localhost:4200/` deve retornar 200. As rotas são /ai-assistant (inicial), /search-system e /new-system.
8. Ao final, informe a URL, o resultado dos testes e do build, e como encerrar o servidor (somente o processo que você iniciou).

Regras: não altere código-fonte, não faça commit e não encerre processos que você não iniciou. Se for alterar `proxy.conf.json`, reinicie o `npm start`. Para build de produção apontando para outro backend, edite `apiUrl` em `src/environments/environment.ts`.
```
