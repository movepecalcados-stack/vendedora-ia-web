import { useState, useEffect } from 'react'
import { Save } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

export default function Configuracao() {
  const { loja, setLoja } = useAuth()
  const [form, setForm] = useState({ nome: '', whatsapp_numero: '', prompt_personalizado: '' })
  const [salvando, setSalvando] = useState(false)
  const [sucesso, setSucesso] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    if (loja) setForm({
      nome: loja.nome || '',
      whatsapp_numero: loja.whatsapp_numero || '',
      prompt_personalizado: loja.prompt_personalizado || '',
    })
  }, [loja])

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSalvando(true)
    setSucesso(false)
    setErro('')
    const novosDados = {
      nome: form.nome.trim(),
      whatsapp_numero: form.whatsapp_numero.trim() || null,
      prompt_personalizado: form.prompt_personalizado.trim(),
    }

    const { error } = await supabase
      .from('lojas')
      .update(novosDados)
      .eq('id', loja.id)

    setSalvando(false)
    if (error) {
      setErro(error.message)
    } else {
      setLoja({ ...loja, ...novosDados })
      setSucesso(true)
      setTimeout(() => setSucesso(false), 3000)
    }
  }

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h1 className="text-xl font-bold text-gray-900 mb-1">Configuração</h1>
      <p className="text-sm text-gray-500 mb-6">Ajuste as informações e a personalidade da sua vendedora</p>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 p-6 flex flex-col gap-5">
        {sucesso && (
          <div className="bg-green-50 text-green-700 text-sm px-3 py-2 rounded-lg">
            Configurações salvas com sucesso!
          </div>
        )}
        {erro && (
          <div className="bg-red-50 text-red-700 text-sm px-3 py-2 rounded-lg">
            Erro: {erro}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nome da loja</label>
          <input
            name="nome"
            value={form.nome}
            onChange={handleChange}
            required
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Número WhatsApp (Phone Number ID)</label>
          <input
            name="whatsapp_numero"
            value={form.whatsapp_numero}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500"
            placeholder="Ex: 554184411516"
          />
          <p className="text-xs text-gray-400 mt-1">ID do número no WhatsApp Business API (Meta)</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Personalidade da vendedora</label>
          <textarea
            name="prompt_personalizado"
            value={form.prompt_personalizado}
            onChange={handleChange}
            rows={6}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-blue-500 resize-none"
            placeholder="Descreva como a IA deve se comportar com os clientes..."
          />
          <p className="text-xs text-gray-400 mt-1">Esse texto é a base do comportamento da vendedora IA</p>
        </div>

        <button
          type="submit"
          disabled={salvando}
          className="flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors"
        >
          <Save size={15} />
          {salvando ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </form>
    </div>
  )
}
