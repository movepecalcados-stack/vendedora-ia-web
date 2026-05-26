import { NavLink, useNavigate } from 'react-router-dom'
import { MessageSquare, Settings, BarChart2, LogOut, Bot, CreditCard } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const links = [
  { to: '/painel', icon: MessageSquare, label: 'Painel' },
  { to: '/metricas', icon: BarChart2, label: 'Métricas' },
  { to: '/configuracao', icon: Settings, label: 'Configuração' },
  { to: '/assinatura', icon: CreditCard, label: 'Assinatura' },
]

export default function Layout({ children }) {
  const { loja, sair } = useAuth()
  const navigate = useNavigate()

  async function handleSair() {
    await sair()
    navigate('/login')
  }

  return (
    <div className="flex min-h-screen">
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="px-5 py-4 border-b border-gray-200">
          <div className="flex items-center gap-2">
            <Bot size={20} className="text-blue-600" />
            <span className="font-bold text-gray-800 text-sm">Vendedora IA</span>
          </div>
          {loja && (
            <p className="text-xs text-gray-500 mt-1 truncate">{loja.nome}</p>
          )}
        </div>

        <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
          {links.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="px-3 py-4 border-t border-gray-200">
          <button
            onClick={handleSair}
            className="flex items-center gap-3 px-3 py-2 w-full rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <LogOut size={18} />
            Sair
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-gray-50">
        {children}
      </main>
    </div>
  )
}
