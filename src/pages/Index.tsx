import { useEffect, useState } from "react"
import { ArrowRight, Leaf, MapPin } from "lucide-react"
import { Link } from "react-router-dom"
import { supabase } from "@/lib/chantan-db"
import { money, type BakeryProduct } from "@/lib/bakery"

export default function Index() {
  const [products, setProducts] = useState<BakeryProduct[]>([])
  useEffect(() => {
    supabase.from("products").select("*").eq("collection", "classic").eq("is_active", true).limit(3)
      .then(({ data }) => setProducts((data || []) as BakeryProduct[]))
  }, [])
  return <>
    <section className="hero-home">
      <img className="hero-photo" src="/assets/bakery-hero.webp" alt="A just-baked assortment of Grove Street Bakery treats" />
      <div className="hero-shade" />
      <div className="container hero-content">
        <p className="hero-kicker">ARTISAN BAKES · THIKA, KENYA</p>
        <h1>Naturally Different.<br /><em>Beautifully Baked.</em></h1>
        <p className="hero-copy">Everyday moments deserve extraordinary treats. Thoughtfully made in small batches, from our kitchen in Thika.</p>
        <div className="hero-actions"><Link className="button button-gold" to="/classic">Explore the bakery <ArrowRight size={17} /></Link><Link className="text-link light-link" to="/about">A little about us <ArrowRight size={15} /></Link></div>
        <div className="hero-location"><MapPin size={16} /> Thika and surrounding areas · Selected Nairobi delivery</div>
      </div>
      <div className="hero-caption">Baked fresh, finished by hand</div>
    </section>
    <section className="intro-strip"><div className="container intro-inner"><Leaf /><p>Tradition in the dough. A little imagination in every finish.</p><span>Our promise, every day</span></div></section>
    <section className="section-space">
      <div className="container">
        <div className="section-heading split-heading"><div><p className="eyebrow">THE CLASSIC BAKERY</p><h2>Good things, made<br />from the beginning.</h2></div><p className="section-note">Cookies for a slow afternoon. Cinnamon rolls for the table. Celebration cakes made to feel like yours.</p></div>
        <div className="product-grid home-products">{products.map(product => <Link className="product-card" to={`/product/${product.id}`} key={product.id}><div className="product-image"><img src={product.image_url} alt={product.name} loading="lazy" /></div><div className="product-info"><div><h3>{product.name}</h3><p>{product.description}</p></div><strong>{money(product.price_kes)}</strong></div></Link>)}</div>
        <div className="center-action"><Link className="button button-outline" to="/classic">Browse all classic bakes <ArrowRight size={16} /></Link></div>
      </div>
    </section>
    <section className="collections-band">
      <div className="collection-tile classic-tile"><img src="/assets/bakery-craft.webp" alt="A baker finishing fresh cinnamon rolls by hand" loading="lazy" /><div className="tile-shade" /><div className="tile-content"><p className="eyebrow">SMALL-BATCH, ALWAYS</p><h2>Classic Bakery</h2><p>Beloved bakes, made with care and a fresh point of view.</p><Link className="text-link light-link" to="/classic">Shop the collection <ArrowRight size={15} /></Link></div></div>
      <div className="collection-tile greenhouse-tile"><div className="leaf-mark"><Leaf size={28} /></div><div className="tile-content"><p className="eyebrow">A SEPARATE, RESTRICTED COLLECTION</p><h2>Greenhouse</h2><p>Cannabis-related products are clearly identified and age-restricted. Sales are currently unavailable pending legal and provider review.</p><Link className="text-link" to="/greenhouse">Read the notice <ArrowRight size={15} /></Link></div><span className="restricted-stamp">18+ · NOT FOR SALE</span></div>
    </section>
    <section className="story-callout"><div className="container story-grid"><div className="story-image"><img src="/assets/cake-box-detail.webp" alt="A finished bake packed thoughtfully for sharing" loading="lazy" /></div><div><p className="eyebrow">A LITTLE MORE THAN A BAKERY</p><h2>For the ordinary day<br />that deserves a little more.</h2><p>We bring traditional baking craft together with modern creativity, making treats for the quiet rituals and the big milestones alike.</p><Link className="button button-dark" to="/about">Meet Grove Street <ArrowRight size={16} /></Link></div></div></section>
    <section className="delivery-ribbon"><div className="container ribbon-inner"><span>Fresh from Thika</span><span className="ribbon-line" /><span>Delivered with care</span><Link to="/contact">Check our delivery areas <ArrowRight size={15} /></Link></div></section>
  </>
}
