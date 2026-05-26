import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [loja, setLoja] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUsuario(session?.user ?? null)
      if (session?.user) buscarLoja(session.user.id)
      else setCarregando(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUsuario(session?.user ?? null)
      if (session?.user) buscarLoja(session.user.id)
      else { setLoja(null); setCarregando(false) }
    })

    return () => subscription.unsubscribe()
  }, [])

  async function buscarLoja(userId) {
    const { data } = await supabase
      .from('lojas')
      .select('*')
      .eq('user_id', userId)
      .single()
    setLoja(data ?? null)
    setCarregando(false)
  }

  async function login(email, senha) {
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha })
    return error
  }

  async function cadastrar(email, senha) {
    const { error } = await supabase.auth.signUp({ email, password: senha })
    return error
  }

  async function sair() {
    await supabase.auth.signOut()
  }

  return (
    <AuthContext.Provider value={{ usuario, loja, setLoja, carregando, login, cadastrar, sair }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
