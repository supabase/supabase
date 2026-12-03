import { useState, useEffect } from 'react'
import './App.css'
import { supabase } from './supabaseClient'
import Auth from './Auth'
import Account from './Account'

function App() {
  const [claims, setClaims] = useState(null)

  useEffect(() => {
    // Only the latest request wins, and a failed one keeps the current claims
    let latest = 0
    const loadClaims = async () => {
      const request = ++latest
      const { data, error } = await supabase.auth.getClaims()
      if (request === latest && !error) setClaims(data?.claims)
    }

    loadClaims()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      loadClaims()
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <div className="container" style={{ padding: '50px 0 100px 0' }}>
      {!claims ? <Auth /> : <Account key={claims.sub} claims={claims} />}
    </div>
  )
}

export default App
