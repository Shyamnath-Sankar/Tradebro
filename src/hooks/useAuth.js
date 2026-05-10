import { useCallback, useEffect, useState } from 'react'
import { auth, onAuthStateChanged, resolveGoogleRedirectResult, signInWithGoogle, signOutUser } from '../services/firebase'

export default function useAuth() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    resolveGoogleRedirectResult().catch((err) => {
      setError(err.message || 'Unable to complete Google sign in. Please try again.')
    })

    return onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser)
      setLoading(false)
    })
  }, [])

  const signIn = useCallback(async () => {
    setError('')
    setLoading(true)
    try {
      const result = await signInWithGoogle()
      setUser(result?.user || auth.currentUser)
      return result?.user || auth.currentUser
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.')
      throw err
    } finally {
      setLoading(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    setError('')
    await signOutUser()
    setUser(null)
  }, [])

  return { user, loading, error, signIn, signOut }
}
