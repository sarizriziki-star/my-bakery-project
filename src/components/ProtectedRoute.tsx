import { Navigate } from "react-router-dom"
import { useAuth } from "@/contexts/AuthContext"

export function ProtectedRoute({ children, admin = false }: { children: React.ReactNode; admin?: boolean }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="page-loading" role="status">Preparing your account…</div>
  if (!user) return <Navigate to="/account" replace />
  if (admin && !["admin", "owner", "super"].includes(user.role)) return <Navigate to="/" replace />
  return <>{children}</>
}
