import { useEffect, useState } from "react"
import { ArrowRight, LockKeyhole } from "lucide-react"
import { Link } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { money, type BakeryProduct } from "@/lib/bakery"
import { useCart } from "@/contexts/CartContext"

export function CollectionPage({ collection }: { collection: "classic" | "greenhouse" }) {
  const [products, setProducts] = useState<BakeryProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [ageConfirmed, setAgeConfirmed] = useState(() => localStorage.getItem("grove-age-confirmed") === "yes")
  const [greenhouseVisible, setGreenhouseVisible] = useState(true)
  const [message, setMessage] = useState("")
  const { add } = useCart()
  const isGreenhouse = collection === "greenhouse"
  useEffect(() => {
    let live = true
    Promise.all([
      supabase.from("products").select("*").eq("collection", collection).order("name"),
      isGreenhouse ? supabase.from("site_settings").select("value").eq("id", "greenhouse_visible").maybeSingle() : Promise.resolve({ data: null }),
    ]).then(([productResult, settingResult]) => {
      if (!live) return
      const rows = (productResult.data || []) as BakeryProduct[]
      setProducts(isGreenhouse ? rows : rows.filter(item => item.is_active))
      const value = settingResult.data?.value
      if (isGreenhouse && typeof value === "boolean") setGreenhouseVisible(value)
      setLoading(false)
    })
    return () => { live = false }
  }, [collection, isGreenhouse])
  const title = isGreenhouse ? "Greenhouse Collection" : "Classic Bakery"
  if (isGreenhouse && !ageConfirmed) return <section className="age-gate"><div className="age-card"><div className="leaf-mark"><LockKeyhole size={26} /></div><p className="eyebrow">RESTRICTED COLLECTION</p><h1>Before you enter</h1><p>This collection contains cannabis-related products. Confirm that you are 18 or older to view the information. Age confirmation does not establish legal eligibility, and no products are currently available for sale.</p><div className="age-actions"><button className="button button-dark" onClick={() => { localStorage.setItem("grove-age-confirmed", "yes"); setAgeConfirmed(true) }}>I confirm I am 18 or older</button><Link className="text-link" to="/">Leave this collection</Link></div><small>Sales are disabled pending confirmation of applicable law and payment and delivery provider support.</small></div></section>
  return <>
    <section className={isGreenhouse ? "collection-hero greenhouse-hero" : "collection-hero classic-hero"}><div className="container collection-hero-inner"><div><p className="eyebrow">{isGreenhouse ? "AGE-RESTRICTED · CANNABIS-RELATED" : "BAKED FRESH IN THIKA"}</p><h1>{title}</h1><p>{isGreenhouse ? "A separate collection, clearly identified. Every product shown is unavailable and cannot be added to a cart." : "Comforting favourites and thoughtful celebration bakes, made in small batches with ingredients we love."}</p></div>{!isGreenhouse && <img src="/assets/bakery-craft.webp" alt="Baker's hands finishing fresh pastries" />}</div></section>
    <section className="section-space"><div className="container">
      {isGreenhouse && <div className="legal-warning"><LockKeyhole size={20} /><div><strong>Not available for sale</strong><p>These cannabis-related products are age-restricted and disabled. Legal eligibility and payment and delivery support have not been confirmed. Do not consume or purchase through this site.</p></div></div>}
      {!greenhouseVisible && isGreenhouse ? <p className="empty-state">This collection is currently hidden by the bakery.</p> : loading ? <p className="empty-state">Gathering today's bakes…</p> : <div className="product-grid">{products.map(product => <article className="product-card" key={product.id}><Link to={`/product/${product.id}`} className="product-image"><img src={product.image_url} alt={product.name} loading="lazy" />{isGreenhouse && <span className="image-stamp">AGE-RESTRICTED</span>}</Link><div className="product-info"><div><h2>{product.name}</h2><p>{product.description}</p><span className="product-stock">{isGreenhouse ? "Unavailable for sale" : product.stock_qty > 0 ? "Made in small batches" : "Currently sold out"}</span></div><strong>{isGreenhouse ? "Not for sale" : money(product.price_kes)}</strong></div>{isGreenhouse ? <button className="button button-disabled" disabled>Sales disabled</button> : <button className="button button-outline add-button" disabled={product.stock_qty < 1} onClick={() => { add(product); setMessage(`${product.name} added to your bag.`); setTimeout(() => setMessage(""), 2500) }}>{product.stock_qty < 1 ? "Sold out" : "Add to bag"} <ArrowRight size={15} /></button>}</article>)}</div>}
      {message && <p className="inline-message" role="status">{message}</p>}
      {!isGreenhouse && <div className="collection-footnote"><span>Have an idea for a celebration cake?</span><Link to="/product/7c6c1dc4-f2ce-4a6d-b23e-a86ee2110005">Customise a celebration cake <ArrowRight size={15} /></Link></div>}
    </div></section>
  </>
}
