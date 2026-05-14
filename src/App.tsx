import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pesquisasApi, type Pesquisa } from './lib/api'

const statusLabel: Record<string, { label: string; className: string }> = {
  pending_review: { label: 'Aguardando revisão', className: 'bg-yellow-100 text-yellow-800' },
  approved: { label: 'Aprovada', className: 'bg-green-100 text-green-800' },
  rejected: { label: 'Rejeitada', className: 'bg-red-100 text-red-800' },
}

function PesquisaCard({ pesquisa, onClick }: { pesquisa: Pesquisa; onClick: () => void }) {
  const s = statusLabel[pesquisa.status] ?? { label: pesquisa.status, className: 'bg-gray-100 text-gray-800' }
  return (
    <div
      onClick={onClick}
      className="bg-white border border-gray-200 rounded-xl p-5 cursor-pointer hover:shadow-md transition-shadow"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-gray-900">{pesquisa.projeto_nome}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{pesquisa.nicho} · {pesquisa.cidade}</p>
        </div>
        <span className={`text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap ${s.className}`}>
          {s.label}
        </span>
      </div>
      <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
        {pesquisa.total_keywords != null && (
          <span>{pesquisa.total_keywords} keywords</span>
        )}
        <span>{new Date(pesquisa.created_at).toLocaleDateString('pt-BR')}</span>
      </div>
    </div>
  )
}

export default function App() {
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const { data: pesquisas, isLoading, error } = useQuery({
    queryKey: ['pesquisas'],
    queryFn: pesquisasApi.list,
  })

  if (selectedId) {
    return (
      <PesquisaView
        pesquisaId={selectedId}
        onBack={() => setSelectedId(null)}
      />
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <h1 className="text-xl font-bold text-gray-900">FullED — Staging Review</h1>
        <p className="text-sm text-gray-500">Revisão de keywords antes de promover para BQ bronze</p>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-8">
        {isLoading && <p className="text-gray-500">Carregando pesquisas...</p>}
        {error && <p className="text-red-500">Erro ao carregar pesquisas.</p>}
        {pesquisas?.length === 0 && (
          <p className="text-gray-500">Nenhuma pesquisa no staging ainda.</p>
        )}
        <div className="grid gap-4">
          {pesquisas?.map(p => (
            <PesquisaCard key={p.id} pesquisa={p} onClick={() => setSelectedId(p.id)} />
          ))}
        </div>
      </main>
    </div>
  )
}

function PesquisaView({ pesquisaId, onBack }: { pesquisaId: string; onBack: () => void }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ['pesquisa', pesquisaId],
    queryFn: () => pesquisasApi.get(pesquisaId),
  })

  if (isLoading) return <div className="p-8 text-gray-500">Carregando...</div>
  if (error || !data) return <div className="p-8 text-red-500">Erro ao carregar pesquisa.</div>

  const { pesquisa, keywords, total, go_count } = data

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4">
        <button onClick={onBack} className="text-gray-500 hover:text-gray-900 text-sm">← Voltar</button>
        <div>
          <h1 className="text-xl font-bold text-gray-900">{pesquisa.projeto_nome}</h1>
          <p className="text-sm text-gray-500">{pesquisa.nicho} · {pesquisa.cidade}</p>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <div className="flex items-center gap-6 mb-6 text-sm text-gray-600">
          <span><strong>{total}</strong> keywords</span>
          <span><strong className="text-green-600">{go_count}</strong> GO</span>
          <span><strong className="text-red-500">{total - go_count}</strong> NO-GO</span>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Keyword</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Vol/mês</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">CPC (R$)</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Score</th>
                <th className="text-center px-4 py-3 font-medium text-gray-600">GO/NO-GO</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {keywords.map(kw => (
                <tr key={kw.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-gray-900">{kw.keyword}</td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {kw.avg_monthly_searches?.toLocaleString('pt-BR') ?? '—'}
                  </td>
                  <td className="px-4 py-3 text-right text-gray-600">
                    {kw.cpc_high_brl != null ? `R$ ${kw.cpc_high_brl.toFixed(2)}` : '—'}
                  </td>
                  <td className="px-4 py-3 text-right font-medium">
                    {kw.score != null ? kw.score.toFixed(0) : '—'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                      kw.go_nogo === 'GO'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-red-100 text-red-600'
                    }`}>
                      {kw.go_nogo ?? '—'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}
