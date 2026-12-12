import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import App from './App.jsx'

// AuthGate acts as a security screen for the application.
// It decides whether to show the login form or the catalogue:
// - Signed out: show the email and password form.
// - Signed in: mount App, which contains the product catalogue.
export default function AuthGate() {
  // React state stores the data that can change while the page is open.
  // Supabase returns a session object after a successful login.
  // We start with null because no login has happened when the page loads.
  const [session, setSession] = useState(null)

  // These two values are controlled by the login form inputs.
  // Updating their state as the user types keeps the input fields in React.
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // useEffect runs after the component is rendered.
  // Here it establishes a Supabase listener that follows authentication changes.
  // The listener handles page refreshes, successful login, and logout.
  useEffect(() => {
    // onAuthStateChange returns both the event and the current session.
    // Whenever Supabase detects an authentication change, setSession updates React.
    const { data } = supabase.auth.onAuthStateChange((event, current) => {
      setSession(current)
    })

    // React calls this cleanup function if AuthGate is removed from the page.
    // Unsubscribing prevents the old listener from continuing in the background.
    return () => data.subscription.unsubscribe()
  }, [])

  // This function runs only when the login form is submitted.
  // e.preventDefault stops the browser from refreshing the page.
  async function handleLogin(e) {
    e.preventDefault()

    // Ask Supabase to find a user whose email and password match.
    // Supabase stores the authenticated session and also updates auth listeners.
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      // Supabase provides a safe human-readable message for login failures.
      // An alert explains why the sign-in attempt did not succeed.
      alert(error.message)
    } else {
      // Clear the password from React state after login for basic security.
      // Supabase itself also stores the session according to its auth configuration.
      setPassword('')
    }
  }

  // This conditional is the authentication gate.
  // Because session starts as null, signed-out users see the login form first.
  if (!session) {
    return (
      <form onSubmit={handleLogin}>
        {/* The email input updates the email state with every character typed. */}
        <input type="email" placeholder="Email" value={email}
          onChange={(e) => setEmail(e.target.value)} required />

        {/* The password input behaves similarly but uses password masking. */}
        <input type="password" placeholder="Password" value={password}
          onChange={(e) => setPassword(e.target.value)} required />

        {/* Submitting this button invokes handleLogin through the form's onSubmit. */}
        <button>Log in</button>
      </form>
    )
  }

  // Once Supabase provides a session, the login form is replaced.
  // The logout button signs out, and App renders the protected catalogue.
  return (
    <>
      <button onClick={() => supabase.auth.signOut()}>Log out</button>
      <App />
    </>
  )
}