import { useState } from "react"
import { Link, NavLink, Outlet } from "react-router-dom"
import { ArrowUpRight, Instagram, Menu, Phone, ShoppingBag, X } from "lucide-react"
import { useAuth } from "@/contexts/AuthContext"
import { useCart } from "@/contexts/CartContext"

const links = [
  ["Classic Bakery", "/classic"],
  ["Greenhouse", "/greenhouse"],
  ["Our story", "/about"],
]

export function SiteShell() {
  const [open, setOpen] = useState(false)
  const { user } = useAuth()
  const { count } = useCart()
  return <div className="min-h-screen bg-background text-foreground">
    <div className="announcement"><span>Small-batch bakes, made in Thika</span><span>Selected Nairobi delivery available</span></div>
    <header className="site-header">
      <div className="container header-inner">
        <button className="icon-button mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        <Link to="/" className="wordmark" aria-label="Grove Street Bakery home"><span className="wordmark-main">GROVE STREET</span><span className="wordmark-sub">BAKERY · THIKA, KENYA</span></Link>
        <nav className={open ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          {links.map(([label, href]) => <NavLink key={href} to={href} onClick={() => setOpen(false)} className={({ isActive }) => isActive ? "nav-link active" : "nav-link"}>{label}</NavLink>)}
          <NavLink to="/contact" onClick={() => setOpen(false)} className="nav-link">Visit & contact</NavLink>
        </nav>
        <div className="header-actions">
          <Link to={user ? "/account" : "/account"} className="account-link">{user ? "My account" : "Sign in"}</Link>
          <Link to="/cart" aria-label={`Shopping bag, ${count} items`} className="bag-link"><ShoppingBag size={19} /><span>Bag</span>{count > 0 && <b>{count}</b>}</Link>
        </div>
      </div>
    </header>
    <main><Outlet /></main>
    <footer className="site-footer">
      <div className="container footer-grid">
        <div><Link to="/" className="footer-brand">GROVE STREET<br />BAKERY</Link><p className="footer-tag">Naturally Different.<br />Beautifully Baked.</p></div>
        <div><h2>Find your favourite</h2><Link to="/classic">Classic Bakery</Link><Link to="/greenhouse">Greenhouse Collection</Link><Link to="/faq">FAQs</Link><Link to="/policies">Policies</Link></div>
        <div><h2>Made in Thika</h2><a href="tel:0718153387"><Phone size={15} /> 0718 153 387</a><a href="https://instagram.com/groovestreetbakery_" target="_blank" rel="noreferrer"><Instagram size={15} /> @groovestreetbakery_ <ArrowUpRight size={14} /></a><p>Thika & surrounding areas<br />Selected Nairobi locations</p></div>
      </div>
      <div className="container footer-bottom"><span>© 2027 Grove Street Bakery</span><span>Freshly made, thoughtfully shared.</span></div>
    </footer>
  </div>
}
