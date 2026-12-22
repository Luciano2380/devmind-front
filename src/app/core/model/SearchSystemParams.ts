export interface SearchSystemParams {
  /** Filtro por nome. */
  name?: string;
  /** Filtro por time. */
  team?: string;
  /** Página (base 0). Padrão da API: 0. */
  page?: number;
  /** Tamanho da página (1–100). Padrão da API: 10. */
  size?: number;
}
