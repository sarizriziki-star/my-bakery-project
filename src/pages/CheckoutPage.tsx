import { useEffect, useState } from "react"
import { ArrowRight, LockKeyhole, MapPin } from "lucide-react"
import { Link, useNavigate } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"
import { money } from "@/lib/bakery"

export default function CheckoutPage() {
  const { user } = useAuth()
  const { lines, subtotal, clear } = useCart()
  const navigate = useNavigate()
  const [zones, setZones] = useState<any[]>([])
  const [profile, setProfile] = useState<any>(null)
  const [zone, setZone] = useState("")
  const [address, setAddress] = useState("")
  const [notes, setNotes] = useState("")
  const [reference, setReference] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")
  const [done, setDone] = useState<any>(null)
  useEffect(() => {
    supabase.from("delivery_zones").select("*").eq("active", true).order("fee_kes").then(({ data }) => setZones(data || []))
    if (user) supabase.from("profiles").select("full_name,phone").eq("id", user.id).maybeSingle().then(({ data }) => { setProfile(data); setAddress(data ? "" : "") })
  }, [user])
  const selectedZone = zones.find(item => item.name === zone)
  async function placeOrder(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError("")
    try {
      const { data, error: orderError } = await supabase.rpc("place_bakery_order", {
        p_id: crypto.randomUUID(), p_customer_name: profile?.full_name || user?.name || "",
        p_phone: profile?.phone || user?.phone || "", p_delivery_zone: zone, p_address: address,
        p_notes: notes, p_items: lines.map(line => ({ id: line.product.id, qty: line.qty, options: line.options })),
      })
      if (orderError) throw orderError
      const order = data as any
      if (reference.trim()) {
        const { error: refError } = await supabase.from("orders").update({ payment_reference: reference.trim() }).eq("id", order.id)
        if (refError) throw refError
      }
      setDone(order); clear()
    } catch (problem) { setError(problem instanceof Error ? problem.message : "We couldn't place that order. Please try again.") }
    finally { setBusy(false) }
  }
  if (done) return <section className="empty-page order-confirmation"><div className="confirmation-mark"><LockKeyhole size={24} /></div><p className="eyebrow">ORDER RECEIVED</p><h1>Thank you. Your order is in.</h1><p>Order <strong>{done.id.slice(0, 8).toUpperCase()}</strong> is waiting for manual Pochi payment verification. A submitted reference is not proof of payment.</p><div className="confirmation-total"><span>{done.delivery_quote_required ? "Bakery items total · delivery quoted separately" : "Order total"}</span><strong>{money(done.total_kes)}</strong></div><Link className="button button-dark" to="/track">Track this order <ArrowRight size={16} /></Link><button className="text-button" onClick={() => navigate("/account")}>Go to my account</button></section>
  if (!lines.length) return <section className="empty-page"><h1>Your bag is empty.</h1><Link className="button button-dark" to="/classic">Explore the bakery</Link></section>
  return <section className="section-space"><div className="container checkout-layout"><div className="checkout-form-wrap"><Link className="back-link" to="/cart">← Back to bag</Link><p className="eyebrow">SECURE CHECKOUT · POCHI LA BIASHARA</p><h1 className="page-title">A few details, then it's yours.</h1><form className="form-stack checkout-form" onSubmit={placeOrder}>
    <label className="field"><span>Name for delivery</span><input required value={profile?.full_name || user?.name || ""} onChange={e => setProfile({ ...profile, full_name: e.target.value })} /></label><label className="field"><span>Phone number</span><input required type="tel" value={profile?.phone || user?.phone || ""} onChange={e => setProfile({ ...profile, phone: e.target.value })} placeholder="07… or +254…" /></label>
    <label className="field"><span><MapPin size={14} /> Delivery area</span><select required value={zone} onChange={e => setZone(e.target.value)}><option value="">Choose a service area</option>{zones.map(item => <option key={item.id} value={item.name}>{item.name}{item.quote_only ? " · delivery quoted separately" : ` · ${money(item.fee_kes)}`}</option>)}</select></label><label className="field"><span>Delivery address or landmark</span><textarea required minLength={5} value={address} onChange={e => setAddress(e.target.value)} placeholder="Estate, building, nearby landmark" /></label><label className="field"><span>Order notes or allergy information</span><textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Share customisation details or allergy concerns" /></label>
    <div className="payment-instructions"><p className="eyebrow">PAY WITH POCHI LA BIASHARA</p><p>Send the displayed amount to the business number below, then enter the M-Pesa transaction reference. The bakery verifies each payment manually before marking it paid.</p><strong className="payment-number">0757714268</strong><label className="field"><span>M-Pesa transaction reference (if already paid)</span><input value={reference} onChange={e => setReference(e.target.value.toUpperCase())} placeholder="e.g. QX…" /></label><small>Submitting a reference does not confirm payment. Do not send cash or use another payment method.</small></div>
    {selectedZone?.quote_only && <p className="quote-note">Delivery for this area is quoted separately by the bakery. The amount shown below covers bakery items only; wait for the delivery quote before sending payment.</p>}
    {error && <p className="form-error" role="alert">{error}</p>}<button className="button button-dark full-button" disabled={busy || !zone}>{busy ? "Placing your order…" : "Place order"}<ArrowRight size={16} /></button>
  </form></div><aside className="checkout-summary"><h2>Your order</h2>{lines.map(line => <div className="summary-row" key={`${line.product.id}-${JSON.stringify(line.options)}`}><span>{line.qty} × {line.product.name}{Object.values(line.options).some(Boolean) ? ` · ${Object.values(line.options).filter(Boolean).join(", ")}` : ""}</span><strong>{money((line.product.price_kes || 0) * line.qty)}</strong></div>)}<div className="summary-row"><span>Delivery</span><strong>{selectedZone ? selectedZone.quote_only ? "Quoted separately" : money(selectedZone.fee_kes) : "Choose an area"}</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal + (selectedZone && !selectedZone.quote_only ? Number(selectedZone.fee_kes) : 0))}</strong></div><p>Orders are accepted from signed-in customers only. Payment is manually verified by Grove Street Bakery.</p></aside></div></section>
}
