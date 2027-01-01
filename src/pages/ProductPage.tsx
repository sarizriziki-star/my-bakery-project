import { useEffect, useState } from "react"
import { ArrowLeft, ArrowRight, LockKeyhole } from "lucide-react"
import { Link, useParams } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { money, type BakeryProduct } from "@/lib/bakery"
import { useCart } from "@/contexts/CartContext"

export default function ProductPage() {
  const { id = "" } = useParams()
  const [product, setProduct] = useState<BakeryProduct | null>(null)
  const [values, setValues] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("")
  const { add } = useCart()
  useEffect(() => { supabase.from("products").select("*").eq("id", id).maybeSingle().then(({ data }) => setProduct(data as BakeryProduct | null)) }, [id])
  if (!product) return <div className="page-loading">Loading this bake…</div>
  const greenhouse = product.collection === "greenhouse"
  const available = product.is_active && product.sales_enabled && product.stock_qty > 0 && !greenhouse
  return <section className="section-space"><div className="container">
    <Link to={greenhouse ? "/greenhouse" : "/classic"} className="back-link"><ArrowLeft size={16} /> Back to {greenhouse ? "Greenhouse" : "the bakery"}</Link>
    <div className="product-detail"><div className="detail-photo"><img src={product.image_url} alt={product.name} />{greenhouse && <span className="image-stamp">AGE-RESTRICTED</span>}</div><div className="detail-copy">
      <p className="eyebrow">{greenhouse ? "CANNABIS-RELATED · AGE-RESTRICTED" : "SMALL-BATCH BAKE · THIKA"}</p><h1>{product.name}</h1><p className="detail-description">{product.description}</p><strong className="detail-price">{greenhouse ? "Not for sale" : money(product.price_kes)}</strong>
      {greenhouse ? <div className="legal-warning"><LockKeyhole size={19} /><p>Sales are disabled. Legal eligibility and payment and delivery provider support have not been confirmed.</p></div> : <>
        {product.options?.map(option => <label className="field" key={option.name}><span>{option.name}</span>{option.values ? <select value={values[option.name] || ""} onChange={e => setValues({ ...values, [option.name]: e.target.value })}><option value="">Choose {option.name.toLowerCase()}</option>{option.values.map(value => <option key={value}>{value}</option>)}</select> : <input type={option.type === "date" ? "date" : "text"} value={values[option.name] || ""} onChange={e => setValues({ ...values, [option.name]: e.target.value })} placeholder={option.name === "Inscription" ? "Add your message" : `Add ${option.name.toLowerCase()}`} />}</label>)}
        <button className="button button-dark full-button" disabled={!available} onClick={() => { add(product, 1, values); setMessage(`${product.name} added to your bag.`) }}>{available ? "Add to your bag" : "Currently unavailable"}<ArrowRight size={16} /></button>{message && <p className="inline-message" role="status">{message}</p>}
        <div className="ingredient-box"><h2>Ingredients & allergens</h2><p>{product.ingredients || "Ingredients vary by bake."}</p><p><strong>Allergens:</strong> {product.allergens || "Ask us before ordering if you have an allergy."}</p></div>
      </>}
    </div></div>
  </div></section>
}
