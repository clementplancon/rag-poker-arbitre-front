export type Mode = 'debutant' | 'arbitre';

export interface RagContext {
  score: number;
  text: string;
  doc_id: string;
  title: string;
  section: string;
  page_start: number;
  page_end: number;
  version: string;
  chunk_index: number;
}

export interface RetrieveResponse {
  classified: { format: string[]; phase: string[] };
  contexts: RagContext[];
}
