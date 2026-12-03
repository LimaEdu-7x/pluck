// Tipos do Motor de Captura Fiel (CDP + Autoscroll + Reescrita Local + Crawler)
import type { AutoscrollOptions } from './autoscroll';
import type { TabGuard, TabInterruption } from './tab-guard';

export interface CapturedResource {
  url: string;
  mimeType: string;
  statusCode: number;
  data: Uint8Array | string;
  isBase64?: boolean;
  headers?: Record<string, string>;
  size?: number;
}

export interface CrawlLimits {
  maxPages: number;
  maxBytes: number;
  includeSubdomains: boolean;
  maxDepth?: number;
  allowedExternalDomains?: string[];
}

export interface FaithfulCaptureOptions {
  tabId?: number;
  url: string;
  title?: string;
  html?: string;
  lang?: string; // idioma da UI para mensagens e textos do ZIP: 'pt' = português, resto = inglês
  mode?: 'page' | 'linked' | 'site';
  limits?: Partial<CrawlLimits>;
  autoscroll?: boolean;
  autoscrollOptions?: AutoscrollOptions;
  recorder?: any;
  /** Vigia da aba original criado no clique (watchTargetTab). Sem ele, o motor cria um próprio. */
  tabGuard?: TabGuard;
  customResources?: CapturedResource[];
  shouldSkipCurrent?: () => boolean; // SPEC-v12: Pular a página atual durante o crawl
  shouldStop?: () => boolean;        // SPEC-v12: Parar e salvar o que já foi capturado
  signal?: AbortSignal;              // AbortSignal para parada
  onProgress?: (loaded: number, total: number, currentItem?: string) => void;
  /** Páginas do site: concluídas e total de páginas aceitas no escopo até o momento (concluídas <= total) */
  onPages?: (done: number, total: number) => void;
}

export interface FaithfulCaptureStats {
  totalPages: number;
  totalAssets: number;
  totalBytes: number;
  brokenImages: number;
  externalAssets: number;
  scrolledHeight?: number;
}

export interface FaithfulCaptureWarnings {
  mainStatus?: number;   // HTTP da página principal quando >= 400
  failedPages?: number;  // Site inteiro: páginas com HTTP >= 400 ou erro de rede
  missing?: Array<{ url: string; reason: string }>; // itens fora do ZIP, com motivo factual
  totalPages?: number;   // Site inteiro: páginas tentadas (inclui a principal)
  networkLost?: boolean; // a rede caiu durante o crawl
  limitReached?: 'bytes' | 'files'; // teto atingido: o pacote foi cortado (aviso, nunca silêncio)
  skippedAssets?: number;          // itens que ficaram de fora do ZIP por causa do teto
  infiniteScroll?: boolean;        // rolagem parou na regra de rolagem infinita (aviso ao usuário)
}

export interface FaithfulCaptureResult {
  filename: string;
  blob: Blob;
  stats: FaithfulCaptureStats;
  files: Record<string, Uint8Array>;
  /** Captura parcial: a aba original fechou ou saiu da origem. O ZIP traz o que já tinha vindo. */
  interrupted?: TabInterruption;
  warnings?: FaithfulCaptureWarnings;
}
