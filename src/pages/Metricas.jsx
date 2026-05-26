import { useEffect, useState } from 'react'
import { TrendingUp, MessageCircle, DollarSign, Zap } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Metricas() {
  const { loja } = useAuth()
  const [dados, setDados] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    if (loja) carregar()
  }, [loja])

  async function carregar() {
    const agora = new Date()
    const inicioMes = new Date(agora.getFullYear(), agora.getMonth(), 1).toISOString()

    const { data: conversasMes } = await supabase
      .from('conversas')
      .select('id')
      .eq('loja_id', loja.id)
      .gte('criada_em', inicioMes)

    const conversaIds = conversasMes?.map(c => c.id) || []

    const queryTokens = async (filtroData) => {
      if (conversaIds.length === 0) return []
      let q = supabase
        .from('mensagens')
        .select('tokens_entrada, tokens_saida')
        .eq('remetente', 'ia')
        .in('conversa_id', conversaIds)
        .not('tokens_entrada', 'is', null)
      if (filtroData) q = q.gte('criada_em', inicioMes)
      const { data } = await q
      return data || []
    }

    const [mes, geral] = await Promise.all([
      queryTokens(true),
      queryTokens(false),
    ])

    function calcular(rows) {
      const entrada = rows.reduce((s, r) => s + (r.tokens_entrada || 0), 0)
      const saida = rows.reduce((s, r) => s + (r.tokens_saida || 0), 0)
      const custoUSD = (entrada / 1_000_000) * 3 + (saida / 1_000_000) * 15
      return { entrada, saida, custoUSD, custoBRL: custoUSD * 5.7, total: rows.length }
    }

    setDados({ mes: calcular(mes), geral: calcular(geral), conversas: conversasMes?.length || 0 })
    setCarregando(false)
  }

  if (carregando) return <div className="p-8 text-gray-500 text-sm">Carregando...</div>

  const cards = [
    { label: 'Conversas este mês', valor: dados.conversas, sub: 'clientes atendidos', icon: MessageCircle, cor: 'text-blue-600' },
    { label: 'Respostas da IA', valor: dados.mes.total, sub: 'mensagens geradas', icon: Zap, cor: 'text-purple-600' },
    { label: 'Tokens usados', valor: (dados.mes.entrada + dados.mes.saida).toLocaleString('pt-BR'), sub: `${dados.mes.entrada.toLocaleString('pt-BR')} entrada · ${dados.mes.saida.toLocaleString('pt-BR')} saída`, icon: TrendingUp, cor: 'text-orange-500' },
    { label: 'Custo estimado', valor: `R$ ${dados.mes.custoBRL.toFixed(2).replace('.', ',')}`, sub: `US$ ${dados.mes.custoUSD.toFixed(4)} · câmbio R$ 5,70`, icon: DollarSign, cor: 'text-green-600' },
  ]

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Métricas</h1>
      <p className="text-sm text-gray-500 mb-6">Uso e custo da IA — mês atual</p>

      <div className="grid grid-cols-2 gap-4 mb-8">
        {cards.map(({ label, valor, sub, icon: Icon, cor }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-200 p-5">
            <div className="flex items-center gap-2 mb-3">
              <Icon size={16} className={cor} />
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
            </div>
            <p className="text-2xl font-bold text-gray-900">{valor}</p>
            <p className="text-xs text-gray-400 mt-1">{sub}</p>
          </div>
        ))}
      </div>

      <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wide mb-3">Total acumulado</h2>
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 mb-1">Respostas</p>
          <p className="text-xl font-bold text-gray-900">{dados.geral.total}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 mb-1">Tokens</p>
          <p className="text-xl font-bold text-gray-900">{(dados.geral.entrada + dados.geral.saida).toLocaleString('pt-BR')}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <p className="text-xs text-gray-400 mb-1">Custo total</p>
          <p className="text-xl font-bold text-green-600">R$ {dados.geral.custoBRL.toFixed(2).replace('.', ',')}</p>
        </div>
      </div>

      <p className="text-xs text-gray-400 mt-6 bg-yellow-50 border border-yellow-100 rounded-lg px-4 py-3">
        Preços: Claude Sonnet 4.5 — US$ 3,00/M tokens entrada · US$ 15,00/M tokens saída
      </p>
    </div>
  )
}
