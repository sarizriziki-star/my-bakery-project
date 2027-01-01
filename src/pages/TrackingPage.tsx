import { useEffect, useState } from "react"
import { ArrowRight, Check, Clock3 } from "lucide-react"
import { Link } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { useAuth } from "@/contexts/AuthContext"
import { orderStages, stageLabel, money } from "@/lib/bakery"

export default function TrackingPage() {
  const { user } = useAuth()
  const [orders, setOrders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!user) return
    supabase.from("orders").select("id,items,total_kes,payment_status,status,created_at,delivery_zone").order("created_at", { ascending: false }).then(({ data }) => { setOrders(data || []); setLoading(false) })
  }, [user])
  return <section className="section-space"><div className="container narrow-container"><p className="eyebrow">ORDER TRACKING</p><h1 className="page-title">A little update on the way.</h1><p className="tracking-intro">Your order details are private to your account. Payment references are checked by the bakery before preparation begins.</p>{loading ? <p className="empty-state">Finding your orders…</p> : orders.length ? <div className="tracking-list">{orders.map(order => { const activeIndex = orderStages.findIndex(([key]) => key === order.status); return <article className="tracking-card" key={order.id}><div className="order-top"><strong>Order {order.id.slice(0, 8).toUpperCase()}</strong><span><Clock3 size={15} /> {stageLabel(order.status)}</span></div><p>{new Date(order.created_at).toLocaleDateString("en-KE")} · {order.delivery_zone} · {money(order.total_kes)}</p><ol className="timeline">{orderStages.map(([key, label], index) => <li className={index <= activeIndex ? "timeline-step reached" : "timeline-step"} key={key}><span className="timeline-dot">{index < activeIndex ? <Check size={12} /> : null}</span><span>{label}</span></li>)}</ol><p className="payment-state">Payment: {order.payment_status === "verified" ? "Verified by the bakery" : "Awaiting manual verification"}</p></article>})}</div> : <div className="empty-inline">No order to track yet. <Link to="/classic">Explore the bakery <ArrowRight size={14} /></Link></div>}<Link className="continue-link" to="/account">Back to my account</Link></div></section>
}
