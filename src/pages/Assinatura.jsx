import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle, CreditCard, Zap, MessageSquare, Clock } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL

export default function Assinatura() {
  const { loja } = useAuth()
  const [searchParams] = useSearchParams()
  const [carregando, setCarregando] = useState(false)
  const sucesso = searchParams.get('sucesso') === '1'

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token
  }

  async function assinar() {
    setCarregando(true)
    const token = await getToken()
    const res = await fetch(`${API_URL}/api/v1/assinatura/checkout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      alert('Erro ao iniciar pagamento. Tente novamente.')
      setCarregando(false)
    }
  }

  async function gerenciar() {
    setCarregando(true)
    const token = await getToken()
    const res = await fetch(`${API_URL}/api/v1/assinatura/portal`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    })
    const data = await res.json()
    if (data.url) {
      window.location.href = data.url
    } else {
      alert('Erro ao abrir portal. Tente novamente.')
      setCarregando(false)
    }
  }

  const ativa = loja?.status_assinatura === 'ativa'

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-6">Assinatura</h1>

      {sucesso && (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <CheckCircle size={20} className="text-green-600 shrink-0" />
          <p className="text-green-700 text-sm font-medium">Pagamento confirmado! Sua assinatura está ativa.</p>
        </div>
      )}

      {ativa ? (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle size={20} className="text-green-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900">Assinatura ativa</p>
              <p className="text-sm text-gray-500">Plano Mensal — R$ 197/mês</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 mb-4">
            <p className="text-sm text-gray-500 mb-3">Inclui:</p>
            <ul className="space-y-2">
              {[
                'Atendimento automático 24h no WhatsApp',
                'IA treinada com seu catálogo de produtos',
                'Aprovação manual de respostas',
                'Métricas de uso e custo',
              ].map(item => (
                <li key={item} className="flex items-center gap-2 text-sm text-gray-700">
                  <CheckCircle size={14} className="text-green-500 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={gerenciar}
            disabled={carregando}
            className="w-full flex items-center justify-center gap-2 border border-gray-300 text-gray-700 py-2.5 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            <CreditCard size={16} />
            {carregando ? 'Aguarde...' : 'Gerenciar assinatura'}
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="bg-blue-600 px-6 py-8 text-center">
            <p className="text-blue-100 text-sm font-medium uppercase tracking-wide mb-2">Plano Mensal</p>
            <div className="flex items-end justify-center gap-1 mb-1">
              <span className="text-white text-4xl font-bold">R$ 197</span>
              <span className="text-blue-200 text-sm mb-1.5">/mês</span>
            </div>
            <p className="text-blue-100 text-xs">Cancele quando quiser</p>
          </div>

          <div className="p-6">
            <ul className="space-y-3 mb-6">
              {[
                { icon: MessageSquare, text: 'Atendimento automático 24h no WhatsApp' },
                { icon: Zap, text: 'IA treinada com seu catálogo de produtos' },
                { icon: CheckCircle, text: 'Aprovação manual de cada resposta' },
                { icon: Clock, text: 'Métricas de uso e custo em tempo real' },
              ].map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-center gap-3 text-sm text-gray-700">
                  <Icon size={16} className="text-blue-500 shrink-0" />
                  {text}
                </li>
              ))}
            </ul>

            <button
              onClick={assinar}
              disabled={carregando}
              className="w-full bg-blue-600 text-white py-3 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {carregando ? 'Redirecionando...' : 'Assinar agora'}
            </button>

            <p className="text-center text-xs text-gray-400 mt-3">
              Pagamento seguro via Stripe
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
