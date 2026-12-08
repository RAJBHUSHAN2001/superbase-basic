import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import App from './App.jsx'

export default function AuthGate() {
  const [session, setSession] = useState(null) // who is logged in
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // watch for login and logout
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, current) => {
      setSession(current)
    })
    return () => data.subscription.unsubscribe()
  }, [])

  async function handleLogin(e) {
    e.preventDefault()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) alert(error.message)
    else setPassword('')
  }

  if (!session) {
    return (
      <form onSubmit={handleLogin}>
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />
        <button>Log in</button>
      </form>
    )
  }

  return (
    <>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      <App />
    </>
  )
}