import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react"
import { Link } from "react-router-dom"
import { useCart, lineKey } from "@/contexts/CartContext"
import { money } from "@/lib/bakery"

export default function CartPage() {
  const { lines, subtotal, setQty, remove } = useCart()
  if (!lines.length) return <section className="empty-page"><ShoppingBag size={34} /><p className="eyebrow">YOUR BAG</p><h1>A little room for something lovely.</h1><p>Your bag is waiting for a fresh favourite.</p><Link className="button button-dark" to="/classic">Explore the bakery <ArrowRight size={16} /></Link></section>
  return <section className="section-space"><div className="container narrow-container"><p className="eyebrow">YOUR BAG</p><h1 className="page-title">A good choice.</h1><div className="cart-list">{lines.map(line => {
    const key = lineKey(line)
    return <article className="cart-row" key={key}><Link to={`/product/${line.product.id}`} className="cart-thumb"><img src={line.product.image_url} alt={line.product.name} /></Link><div className="cart-copy"><Link to={`/product/${line.product.id}`}><h2>{line.product.name}</h2></Link>{Object.entries(line.options).filter(([, value]) => value).map(([name, value]) => <p key={name}>{name}: {value}</p>)}<strong>{money(line.product.price_kes)}</strong><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => setQty(key, line.qty - 1)}><Minus size={14} /></button><span>{line.qty}</span><button aria-label="Increase quantity" onClick={() => setQty(key, line.qty + 1)}><Plus size={14} /></button></div></div><div className="cart-end"><strong>{money((line.product.price_kes || 0) * line.qty)}</strong><button className="text-button" aria-label={`Remove ${line.product.name}`} onClick={() => remove(key)}><Trash2 size={16} /></button></div></article>
  })}</div><div className="cart-total"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><p className="cart-note">Delivery is calculated from your service area at checkout. Custom cake details are confirmed before baking.</p><Link className="button button-dark full-button" to="/checkout">Continue to checkout <ArrowRight size={16} /></Link><Link className="continue-link" to="/classic">Continue browsing</Link></div></section>
}
