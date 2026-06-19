import { useEffect, useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle, XCircle, Edit3, Clock, MessageSquare } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const API_URL = import.meta.env.VITE_API_URL
const VAPID_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  const output = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; i++) output[i] = rawData.charCodeAt(i)
  return output
}

export default function Dashboard() {
  const { loja } = useAuth()
  const navigate = useNavigate()
  const [pendentes, setPendentes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [textos, setTextos] = useState({})
  const pushAtivado = useRef(false)

  useEffect(() => {
    if (!loja) {
      navigate('/onboarding')
      return
    }
    carregarPendentes()
    ativarNotificacoes()
    const interval = setInterval(carregarPendentes, 5000)
    return () => clearInterval(interval)
  }, [loja])

  async function getToken() {
    const { data: { session } } = await supabase.auth.getSession()
    return session?.access_token
  }

  async function ativarNotificacoes() {
    if (pushAtivado.current) return
    if (!VAPID_KEY || !('serviceWorker' in navigator) || !('PushManager' in window)) return

    try {
      const reg = await navigator.serviceWorker.register('/sw.js')
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') return

      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_KEY),
      })

      const token = await getToken()
      await fetch(`${API_URL}/api/v1/push-subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(sub),
      })
      pushAtivado.current = true
    } catch (err) {
      console.log('Notificações indisponíveis:', err.message)
    }
  }

  async function carregarPendentes() {
    if (!loja) return

    const { data: conversas } = await supabase
      .from('conversas')
      .select('id, cliente_nome, cliente_whatsapp')
      .eq('loja_id', loja.id)
      .eq('status', 'aberta')

    if (!conversas?.length) {
      setPendentes([])
      setCarregando(false)
      return
    }

    const conversaIds = conversas.map(c => c.id)

    const [{ data: mensagens }, { data: mensagensCliente }] = await Promise.all([
      supabase
        .from('mensagens')
        .select('id, texto, conversa_id, criada_em')
        .eq('remetente', 'ia')
        .is('aprovada', null)
        .eq('enviada', false)
        .in('conversa_id', conversaIds)
        .order('criada_em', { ascending: false }),
      supabase
        .from('mensagens')
        .select('texto, conversa_id, criada_em')
        .eq('remetente', 'cliente')
        .in('conversa_id', conversaIds)
        .order('criada_em', { ascending: false }),
    ])

    const resultado = (mensagens || []).map(msg => {
      const conversa = conversas.find(c => c.id === msg.conversa_id)
      const msgCliente = (mensagensCliente || []).find(
        m => m.conversa_id === msg.conversa_id && new Date(m.criada_em) < new Date(msg.criada_em)
      )
      return {
        id: msg.id,
        texto: msg.texto,
        criada_em: msg.criada_em,
        conversa_id: msg.conversa_id,
        cliente_nome: conversa?.cliente_nome || 'Desconhecido',
        cliente_whatsapp: conversa?.cliente_whatsapp || '',
        mensagem_cliente: msgCliente?.texto || null,
      }
    })

    setPendentes(resultado)
    setTextos(prev => {
      const novo = { ...prev }
      resultado.forEach(m => { if (!novo[m.id]) novo[m.id] = m.texto })
      return novo
    })
    setCarregando(false)
  }

  async function chamarAPI(path, body = null) {
    const token = await getToken()
    const opts = {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    }
    if (body) opts.body = JSON.stringify(body)
    const res = await fetch(`${API_URL}/api/v1${path}`, opts)
    return res.json()
  }

  async function aprovar(id) {
    await chamarAPI(`/mensagens/${id}/aprovar`)
    carregarPendentes()
  }

  async function editar(id) {
    const texto = textos[id]?.trim()
    if (!texto) return
    await chamarAPI(`/mensagens/${id}/editar`, { texto })
    carregarPendentes()
  }

  async function descartar(id) {
    if (!confirm('Descartar essa sugestão?')) return
    await chamarAPI(`/mensagens/${id}/descartar`)
    carregarPendentes()
  }

  function formatarHora(iso) {
    return new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
  }

  if (carregando) {
    return <div className="p-8 text-gray-500 text-sm">Carregando...</div>
  }

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold text-gray-900">Painel de aprovação</h1>
        <span className="text-sm text-gray-500 flex items-center gap-1">
          <Clock size={14} />
          {pendentes.length > 0 ? `${pendentes.length} aguardando` : 'Nenhuma pendente'}
        </span>
      </div>

      {pendentes.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-12 text-center">
          <CheckCircle size={40} className="text-green-400 mx-auto mb-3" />
          <p className="text-gray-500">Nenhuma mensagem pendente.</p>
          <p className="text-gray-400 text-sm mt-1">Você será notificado quando chegar algo novo.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {pendentes.map(msg => (
            <div key={msg.id} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="bg-blue-50 px-5 py-3 flex justify-between items-center border-b border-blue-100">
                <div>
                  <p className="font-semibold text-blue-700 text-sm">{msg.cliente_nome}</p>
                  <p className="text-xs text-gray-500">{msg.cliente_whatsapp}</p>
                </div>
                <p className="text-xs text-gray-400">{formatarHora(msg.criada_em)}</p>
              </div>

              <div className="p-5">
                {msg.mensagem_cliente && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1.5 flex items-center gap-1">
                      <MessageSquare size={12} /> Cliente disse:
                    </p>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-600 italic">
                      {msg.mensagem_cliente}
                    </div>
                  </div>
                )}

                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">IA sugere:</p>
                <textarea
                  value={textos[msg.id] || ''}
                  onChange={e => setTextos(t => ({ ...t, [msg.id]: e.target.value }))}
                  rows={3}
                  className="w-full border border-blue-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
                />

                <div className="flex gap-2 mt-3 flex-wrap">
                  <button
                    onClick={() => aprovar(msg.id)}
                    className="flex items-center gap-1 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle size={15} /> Aprovar e Enviar
                  </button>
                  <button
                    onClick={() => editar(msg.id)}
                    className="flex items-center gap-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 transition-colors"
                  >
                    <Edit3 size={15} /> Enviar Editado
                  </button>
                  <button
                    onClick={() => descartar(msg.id)}
                    className="flex items-center gap-1 bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors"
                  >
                    <XCircle size={15} /> Descartar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
