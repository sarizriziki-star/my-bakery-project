import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import { supabase } from "@/lib/chantan-db"

type AppUser = { id: string; email: string; name: string; phone: string; role: string }
type AuthContextValue = {
  user: AppUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  signUp: (email: string, password: string, name: string, phone: string) => Promise<{ ok: boolean; error?: string }>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function toUser(user: any): AppUser | null {
  if (!user) return null
  return {
    id: user.id,
    email: user.email || "",
    name: user.user_metadata?.full_name || user.user_metadata?.display_name || "",
    phone: user.user_metadata?.phone || "",
    role: user.app_metadata?.role || "user",
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return
      const current = toUser(data.session?.user)
      setUser(current)
      setLoading(false)
      if (current) void ensureProfile(current.id, current.email)
    })
    const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = toUser(session?.user)
      setUser(current)
      setLoading(false)
      if (current) setTimeout(() => { void ensureProfile(current.id, current.email) }, 0)
    })
    return () => { alive = false; subscription.subscription.unsubscribe() }
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    user,
    loading,
    async signIn(email, password) {
      try {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        return error ? { ok: false, error: error.message } : { ok: true }
      } catch (error) { return { ok: false, error: error instanceof Error ? error.message : "Sign in failed." } }
    },
    async signUp(email, password, name, phone) {
      try {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: name, phone } } })
        if (error) return { ok: false, error: error.message }
        if (data.user) {
          await supabase.from("profiles").upsert({ id: data.user.id, email, full_name: name, phone }, { onConflict: "id", ignoreDuplicates: true })
        }
        return { ok: true }
      } catch (error) { return { ok: false, error: error instanceof Error ? error.message : "Registration failed." } }
    },
    async signOut() { await supabase.auth.signOut() },
  }), [user, loading])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

async function ensureProfile(id: string, email: string) {
  await supabase.from("profiles").upsert({ id, email }, { onConflict: "id", ignoreDuplicates: true })
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error("useAuth must be used inside AuthProvider")
  return value
}
