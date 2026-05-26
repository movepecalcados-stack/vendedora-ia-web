import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Cadastro from './pages/Cadastro'
import Onboarding from './pages/Onboarding'
import Dashboard from './pages/Dashboard'
import Metricas from './pages/Metricas'
import Configuracao from './pages/Configuracao'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/onboarding" element={
            <ProtectedRoute><Onboarding /></ProtectedRoute>
          } />
          <Route path="/painel" element={
            <ProtectedRoute>
              <Layout><Dashboard /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/metricas" element={
            <ProtectedRoute>
              <Layout><Metricas /></Layout>
            </ProtectedRoute>
          } />
          <Route path="/configuracao" element={
            <ProtectedRoute>
              <Layout><Configuracao /></Layout>
            </ProtectedRoute>
          } />
          <Route path="*" element={<Navigate to="/painel" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
