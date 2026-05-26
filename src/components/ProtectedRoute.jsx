import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, requerAssinatura = true }) {
  const { usuario, loja, carregando } = useAuth()

  if (carregando) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Carregando...</p>
      </div>
    )
  }

  if (!usuario) return <Navigate to="/login" replace />
  if (!loja) return <Navigate to="/onboarding" replace />
  if (requerAssinatura && loja.status_assinatura !== 'ativa') {
    return <Navigate to="/assinatura" replace />
  }

  return children
}
