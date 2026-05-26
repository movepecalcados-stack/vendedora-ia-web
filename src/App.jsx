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
import Assinatura from './pages/Assinatura'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/cadastro" element={<Cadastro />} />
          <Route path="/onboarding" element={
            <ProtectedRoute requerAssinatura={false}><Onboarding /></ProtectedRoute>
          } />
          <Route path="/assinatura" element={
            <ProtectedRoute requerAssinatura={false}>
              <Layout><Assinatura /></Layout>
            </ProtectedRoute>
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
