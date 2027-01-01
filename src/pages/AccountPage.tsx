import { useEffect, useState } from "react"
import { ArrowRight, Clock3, LogOut, Package, UserRound } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { useAuth } from "@/contexts/AuthContext"
import { money, stageLabel } from "@/lib/bakery"

export default function AccountPage() {
  const { user, signIn, signUp, signOut } = useAuth()
  const navigate = useNavigate()
  const [mode, setMode] = useState<"login" | "signup">("login")
  const [name, setName] = useState(user?.name || "")
  const [phone, setPhone] = useState(user?.phone || "")
  const [email, setEmail] = useState(user?.email || "")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")
  const [orders, setOrders] = useState<any[]>([])
  const [references, setReferences] = useState<Record<string, string>>({})
  useEffect(() => {
    if (user) supabase.from("orders").select("id,items,total_kes,payment_status,status,payment_reference,created_at,delivery_zone").order("created_at", { ascending: false }).then(({ data }) => setOrders(data || []))
  }, [user])
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError("")
    const result = mode === "login" ? await signIn(email, password) : await signUp(email, password, name, phone)
    if (!result.ok) { setError(result.error || "Please try again."); return }
    if (mode === "signup") setNotice("Your account is ready. If confirmation is enabled, check your inbox after the bakery connects its email service.")
    else navigate("/account")
  }
  async function saveProfile(e: React.FormEvent) {
    e.preventDefault(); setError(""); setNotice("")
    const { error: updateError } = await supabase.from("profiles").update({ full_name: name, phone }).eq("id", user!.id)
    if (updateError) setError(updateError.message); else setNotice("Your details have been saved.")
  }
  async function saveReference(id: string) {
    const reference = (references[id] || "").trim()
    if (reference.length < 5) { setError("Enter the M-Pesa reference from your message."); return }
    const { error: updateError } = await supabase.from("orders").update({ payment_reference: reference }).eq("id", id)
    if (updateError) setError(updateError.message)
    else { setNotice("Your reference has been submitted for manual verification."); setOrders(rows => rows.map(row => row.id === id ? { ...row, payment_reference: reference } : row)) }
  }
  if (!user) return <section className="auth-section"><div className="auth-card"><p className="eyebrow">YOUR GROVE STREET ACCOUNT</p><h1>{mode === "login" ? "Welcome back." : "Let's make it yours."}</h1><p className="auth-intro">Sign in or create an account to place an order and follow every step.</p><form onSubmit={submit} className="form-stack">
    {mode === "signup" && <><label className="field"><span>Your name</span><input required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></label><label className="field"><span>Phone number</span><input required type="tel" value={phone} onChange={e => setPhone(e.target.value)} autoComplete="tel" placeholder="07… or +254…" /></label></>}
    <label className="field"><span>Email address</span><input required type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label><label className="field"><span>Password</span><input required type="password" minLength={8} value={password} onChange={e => setPassword(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></label>
    {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="inline-message" role="status">{notice}</p>}<button className="button button-dark full-button">{mode === "login" ? "Sign in" : "Create account"}<ArrowRight size={16} /></button></form><p className="auth-switch">{mode === "login" ? "New to Grove Street?" : "Already have an account?"} <button className="text-button" onClick={() => { setError(""); setNotice(""); setMode(mode === "login" ? "signup" : "login") }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p></div></section>
  return <section className="section-space"><div className="container account-layout"><aside className="account-sidebar"><p className="eyebrow">YOUR ACCOUNT</p><h1>Hello, {user.name || user.email.split("@")[0]}.</h1><p>Your bakes, your details, all in one place.</p><button className="text-button signout-button" onClick={() => void signOut()}><LogOut size={16} /> Sign out</button></aside><div className="account-main"><section className="account-panel"><div className="panel-heading"><UserRound /><div><h2>Your details</h2><p>Keep your delivery information current.</p></div></div><form className="profile-form" onSubmit={saveProfile}><label className="field"><span>Full name</span><input value={name} onChange={e => setName(e.target.value)} required /></label><label className="field"><span>Phone</span><input type="tel" value={phone} onChange={e => setPhone(e.target.value)} required /></label><button className="button button-outline">Save details</button></form>{error && <p className="form-error">{error}</p>}{notice && <p className="inline-message">{notice}</p>}</section>
    <section className="account-panel"><div className="panel-heading"><Package /><div><h2>Your orders</h2><p>Payment references and progress updates.</p></div></div>{orders.length ? <div className="order-list">{orders.map(order => <article className="order-card" key={order.id}><div className="order-top"><strong>Order {order.id.slice(0, 8).toUpperCase()}</strong><span><Clock3 size={14} /> {stageLabel(order.status)}</span></div><p>{new Date(order.created_at).toLocaleDateString("en-KE")} · {order.delivery_zone} · {money(order.total_kes)}</p><p className="order-items">{(order.items || []).map((item: any) => `${item.qty} × ${item.name}`).join(" · ")}</p><div className="order-payment"><span>Payment: {order.payment_status === "verified" ? "Verified" : "Awaiting verification"}</span>{order.payment_reference ? <small>Reference submitted: {order.payment_reference}</small> : order.payment_status !== "verified" && <div className="reference-submit"><input aria-label="M-Pesa transaction reference" placeholder="M-Pesa transaction reference" value={references[order.id] || ""} onChange={e => setReferences({ ...references, [order.id]: e.target.value })} /><button className="button button-small" onClick={() => void saveReference(order.id)}>Submit reference</button></div>}</div></article>)}</div> : <div className="empty-inline">No orders yet. <Link to="/classic">Find a favourite <ArrowRight size={14} /></Link></div>}</section><Link className="track-link" to="/track">Open order tracking <ArrowRight size={15} /></Link></div></div></section>
}
