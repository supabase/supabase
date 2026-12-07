import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabaseClient'
import Auth from './Auth'
import Account from './Account'

function App() {
  const [claims, setClaims] = useState(null)
  const [claimsError, setClaimsError] = useState(null)

  useEffect(() => {
    // Only the latest request wins. A failed one is reported, not treated as signed out
    let latest = 0
    let userId
    const loadClaims = async () => {
      const request = ++latest
      const { data, error } = await supabase.auth.getClaims()
      if (request !== latest) return
      setClaimsError(error)
      if (!error) setClaims(data?.claims)
    }

    loadClaims()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      // Drop claims and errors that belong to an ended session or another user
      if (session?.user.id !== userId) setClaimsError(null)
      userId = session?.user.id
      setClaims((current) => (current?.sub === session?.user.id ? current : null))
      loadClaims()
    })

    return () => {
      latest++
      subscription.unsubscribe()
    }
  }, [])

  return (
    <div className="container" style={{ padding: '50px 0 100px 0' }}>
      {claimsError && <p>Could not verify your session. Reload the page to try again.</p>}
      {claims ? <Account key={claims.sub} claims={claims} /> : !claimsError && <Auth />}
    </div>
  )
}

export default App
