import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
})

export interface Pesquisa {
  id: string
  projeto_nome: string
  nicho: string
  cidade: string
  status: 'pending_review' | 'approved' | 'rejected'
  created_at: string
  reviewed_at: string | null
  total_keywords?: number
}

export interface Keyword {
  id: number
  pesquisa_id: string
  keyword: string
  avg_monthly_searches: number | null
  competition: string | null
  competition_index: number | null
  cpc_low_brl: number | null
  cpc_high_brl: number | null
  score: number | null
  go_nogo: 'GO' | 'NO-GO' | null
  status: 'pending' | 'approved' | 'rejected'
  board_note: string | null
  kw_type: 'principal' | 'silo' | 'geo' | 'descarta' | null
}

export interface PesquisaDetail {
  pesquisa: Pesquisa
  keywords: Keyword[]
  total: number
  go_count: number
}

export const pesquisasApi = {
  list: () => api.get<Pesquisa[]>('/pesquisas/').then(r => r.data),
  get: (id: string) => api.get<PesquisaDetail>(`/pesquisas/${id}`).then(r => r.data),
  approve: (id: string, approved_keywords: string[]) =>
    api.post(`/pesquisas/${id}/approve`, { approved_keywords }).then(r => r.data),
  reject: (id: string) =>
    api.post(`/pesquisas/${id}/reject`).then(r => r.data),
  updateKeyword: (pesquisaId: string, kwId: number, data: Partial<Keyword>) =>
    api.patch(`/pesquisas/${pesquisaId}/keywords/${kwId}`, data).then(r => r.data),
  deleteKeyword: (pesquisaId: string, kwId: number) =>
    api.delete(`/pesquisas/${pesquisaId}/keywords/${kwId}`).then(r => r.data),
}
