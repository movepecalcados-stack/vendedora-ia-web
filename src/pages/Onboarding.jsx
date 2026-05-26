import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Bot } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Onboarding() {
  const { usuario, setLoja } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    nome: '',
    whatsapp_numero: '',
    prompt_personalizado: '',
  })
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setErro('')
    if (!form.nome.trim()) { setErro('Nome da loja é obrigatório.'); return }

    setCarregando(true)
    const { data, error } = await supabase
      .from('lojas')
      .insert({
        user_id: usuario.id,
        nome: form.nome.trim(),
        whatsapp_numero: form.whatsapp_numero.trim() || null,
        prompt_personalizado: form.prompt_personalizado.trim() || gerarPromptPadrao(form.nome.trim()),
      })
      .select()
      .single()

    setCarregando(false)
    if (error) {
      setErro('Erro ao salvar. Tente novamente.')
    } else {
      setLoja(data)
      navigate('/painel')
    }
  }

  function gerarPromptPadrao(nome) {
    return `Você é uma vendedora virtual da loja ${nome}. Seja simpática, prestativa e ajude os clientes a encontrar o produto ideal. Fale em português brasileiro informal.`
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 w-full max-w-lg">
        <div className="flex items-center gap-2 mb-6">
          <Bot size={24} className="text-blue-600" />
          <span className="font-bold text-gray-900 text-lg">Vendedora IA</span>
        </div>

        <h1 className="text-xl font-bold text-gray-900 mb-1">Configure sua loja</h1>
        <p className="text-sm text-gray-500 mb-6">Essas informações definem como a IA vai atender seus clientes</p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {erro && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg">{erro}</div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da loja *</label>
            <input
              name="nome"
              value={form.nome}
              onChange={handleChange}
              required
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              placeholder="Ex: Move Pé Calçados"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Número WhatsApp (com DDI)</label>
            <input
              name="whatsapp_numero"
              value={form.whatsapp_numero}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
              placeholder="Ex: 554184411516"
            />
            <p className="text-xs text-gray-400 mt-1">Phone Number ID do WhatsApp Business API</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Personalidade da vendedora</label>
            <textarea
              name="prompt_personalizado"
              value={form.prompt_personalizado}
              onChange={handleChange}
              rows={4}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
              placeholder={gerarPromptPadrao(form.nome || 'sua loja')}
            />
            <p className="text-xs text-gray-400 mt-1">Deixe em branco para usar o padrão</p>
          </div>

          <button
            type="submit"
            disabled={carregando}
            className="bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            {carregando ? 'Salvando...' : 'Começar a usar'}
          </button>
        </form>
      </div>
    </div>
  )
}
