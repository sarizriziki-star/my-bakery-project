import { useEffect, useMemo, useState } from "react"
import { BarChart3, Boxes, Check, ClipboardList, ImageUp, Leaf, MapPin, Package, Plus, Save, Users } from "lucide-react"
import { supabase } from "@/lib/chantan-db"
import { money, stageLabel, type BakeryProduct } from "@/lib/bakery"

const tabs = [["overview", "Overview"], ["products", "Products"], ["orders", "Orders"], ["customers", "Customers"], ["delivery", "Delivery & collections"], ["guide", "Owner guide"]] as const
const emptyProduct = { name: "", slug: "", description: "", collection: "classic", price_kes: "", image_url: "", ingredients: "", allergens: "", stock_qty: "0", is_active: true, age_restricted: false, options_json: "[]" }

export default function AdminPage() {
  const [tab, setTab] = useState<string>("overview")
  const [products, setProducts] = useState<BakeryProduct[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [zones, setZones] = useState<any[]>([])
  const [customers, setCustomers] = useState<any[]>([])
  const [greenhouseVisible, setGreenhouseVisible] = useState(true)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState<any>(emptyProduct)
  const [zoneName, setZoneName] = useState("")
  const [zoneRegion, setZoneRegion] = useState("")
  const [zoneFee, setZoneFee] = useState("0")
  const [zoneQuote, setZoneQuote] = useState(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState("")
  const [error, setError] = useState("")
  const [uploading, setUploading] = useState(false)
  const [deleteCandidate, setDeleteCandidate] = useState<BakeryProduct | null>(null)
  async function load() {
    const [p, o, z, setting] = await Promise.all([
      supabase.from("products").select("*").order("created_at", { ascending: false }),
      supabase.from("orders").select("*").order("created_at", { ascending: false }),
      supabase.from("delivery_zones").select("*").order("name"),
      supabase.from("site_settings").select("value").eq("id", "greenhouse_visible").maybeSingle(),
    ])
    setProducts((p.data || []) as BakeryProduct[]); setOrders(o.data || []); setZones(z.data || [])
    if (typeof setting.data?.value === "boolean") setGreenhouseVisible(setting.data.value)
  }
  useEffect(() => { void load() }, [])
  useEffect(() => { if (tab === "customers") supabase.rpc("admin_bakery_customers").then(({ data, error: e }) => { if (e) setError(e.message); else setCustomers(data || []) }) }, [tab])
  const verified = orders.filter(order => order.payment_status === "verified")
  const revenue = verified.reduce((sum, order) => sum + Number(order.total_kes || 0), 0)
  const lowStock = products.filter(product => product.collection === "classic" && product.stock_qty < 5)
  const sortedOrders = useMemo(() => orders, [orders])
  function startEdit(product?: BakeryProduct) {
    setEditing(product?.id || null)
    setForm(product ? { ...product, price_kes: product.price_kes ?? "", stock_qty: String(product.stock_qty), options_json: JSON.stringify(product.options || [], null, 2) } : { ...emptyProduct })
    setError(""); setNotice("")
  }
  async function uploadPhoto(file?: File) {
    if (!file) return
    setUploading(true); setError("")
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_")
      const path = `grove-products/${Date.now()}-${safe}`
      const { error: uploadError } = await supabase.storage.from("chantan-public").upload(path, file, { upsert: true })
      if (uploadError) throw uploadError
      const { data } = supabase.storage.from("chantan-public").getPublicUrl(path)
      setForm((current: any) => ({ ...current, image_url: data.publicUrl })); setNotice("Photo added.")
    } catch (problem) { setError(problem instanceof Error ? problem.message : "Photo upload failed.") }
    finally { setUploading(false) }
  }
  async function saveProduct(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("")
    let options: unknown[]
    try { options = JSON.parse(form.options_json || "[]") } catch { setBusy(false); setError("Customisation options must be valid JSON."); return }
    const row = { name: form.name, slug: form.slug || form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-"), description: form.description, collection: form.collection, price_kes: form.collection === "greenhouse" ? null : Number(form.price_kes), image_url: form.image_url, ingredients: form.ingredients, allergens: form.allergens, stock_qty: form.collection === "greenhouse" ? 0 : Number(form.stock_qty), is_active: !!form.is_active, age_restricted: form.collection === "greenhouse" ? true : !!form.age_restricted, sales_enabled: form.collection === "classic", options }
    const result = editing ? await supabase.from("products").update(row).eq("id", editing) : await supabase.from("products").insert(row)
    setBusy(false)
    if (result.error) setError(result.error.message); else { setNotice("Product saved."); startEdit(); await load() }
  }
  async function deleteProduct(id: string) {
    const { error: e } = await supabase.from("products").delete().eq("id", id)
    if (e) setError(e.message); else { setNotice("Product removed."); setDeleteCandidate(null); await load() }
  }
  async function orderAction(id: string, action: string, value = "") {
    setError(""); setNotice("")
    const { error: e } = await supabase.rpc("admin_update_bakery_order", { p_order_id: id, p_action: action, p_value: value })
    if (e) setError(e.message); else { setNotice(action === "verify_payment" ? "Payment verified and stock updated." : "Order status updated."); await load() }
  }
  async function saveZone(e: React.FormEvent) {
    e.preventDefault(); setError("")
    const { error: e2 } = await supabase.from("delivery_zones").insert({ name: zoneName, region: zoneRegion, fee_kes: Number(zoneFee), quote_only: zoneQuote, active: true })
    if (e2) setError(e2.message); else { setZoneName(""); setZoneRegion(""); setZoneFee("0"); setNotice("Delivery area added."); await load() }
  }
  async function saveGreenhouseVisibility() {
    const { error: e } = await supabase.from("site_settings").upsert({ id: "greenhouse_visible", value: greenhouseVisible, updated_at: new Date().toISOString() })
    if (e) setError(e.message); else setNotice("Collection visibility saved.")
  }
  return <section className="admin-section"><div className="container admin-container"><div className="admin-heading"><div><p className="eyebrow">GROVE STREET · STAFF ONLY</p><h1>Bakery desk</h1></div><span className="admin-badge"><Check size={14} /> Administrator</span></div><div className="admin-tabs" role="tablist">{tabs.map(([key, label]) => <button key={key} className={tab === key ? "admin-tab selected" : "admin-tab"} onClick={() => { setTab(key); setError(""); setNotice("") }} role="tab" aria-selected={tab === key}>{label}</button>)}</div>
    {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="inline-message" role="status">{notice}</p>}
    {deleteCandidate && <div className="confirm-backdrop"><section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-heading"><h2 id="delete-heading">Remove this product?</h2><p>{deleteCandidate.name} will be removed from the catalogue.</p><div className="admin-form-actions"><button className="button button-dark" onClick={() => void deleteProduct(deleteCandidate.id)}>Remove product</button><button className="button button-outline" onClick={() => setDeleteCandidate(null)}>Keep product</button></div></section></div>}
    {tab === "overview" && <><div className="stat-grid"><article><span><BarChart3 /> Verified revenue</span><strong>{money(revenue)}</strong><small>Verified orders only</small></article><article><span><ClipboardList /> Incoming orders</span><strong>{orders.length}</strong><small>{orders.filter(order => order.payment_status !== "verified").length} awaiting payment review</small></article><article><span><Boxes /> Catalogue</span><strong>{products.length}</strong><small>{lowStock.length} low-stock items</small></article><article><span><Users /> Customers</span><strong>{customers.length || "—"}</strong><small>Customer list opens in Customers</small></article></div><div className="admin-panel"><h2>Needs attention</h2>{lowStock.length ? lowStock.map(product => <p className="attention-row" key={product.id}><Package size={16} /> {product.name} · {product.stock_qty} left</p>) : <p className="empty-inline">No classic items are below five in stock.</p>}{orders.filter(order => order.payment_status !== "verified").slice(0, 5).map(order => <p className="attention-row" key={order.id}><ClipboardList size={16} /> Order {order.id.slice(0, 8).toUpperCase()} · {order.payment_reference || "No reference yet"}</p>)}</div></>}
    {tab === "products" && <div className="admin-two-col"><section className="admin-panel"><div className="panel-heading"><Package /><div><h2>{editing ? "Edit product" : "Add a product"}</h2><p>Keep classic bakes orderable; greenhouse items remain disabled.</p></div></div><form className="form-stack" onSubmit={saveProduct}><label className="field"><span>Product name</span><input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label><label className="field"><span>Collection</span><select value={form.collection} onChange={e => setForm({ ...form, collection: e.target.value })}><option value="classic">Classic Bakery</option><option value="greenhouse">Greenhouse · restricted</option></select></label><label className="field"><span>Description</span><textarea required value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></label>{form.collection === "classic" && <><label className="field"><span>Price (KSh)</span><input required type="number" min="1" value={form.price_kes} onChange={e => setForm({ ...form, price_kes: e.target.value })} /></label><label className="field"><span>Stock quantity</span><input type="number" min="0" value={form.stock_qty} onChange={e => setForm({ ...form, stock_qty: e.target.value })} /></label></>}<label className="field"><span>Product photo</span><input type="file" accept="image/*" onChange={e => void uploadPhoto(e.target.files?.[0])} />{uploading && <small>Uploading photo…</small>}</label><label className="field"><span>Image address</span><input value={form.image_url} onChange={e => setForm({ ...form, image_url: e.target.value })} /></label><label className="field"><span>Ingredients</span><textarea value={form.ingredients} onChange={e => setForm({ ...form, ingredients: e.target.value })} /></label><label className="field"><span>Allergens</span><input value={form.allergens} onChange={e => setForm({ ...form, allergens: e.target.value })} /></label><label className="field"><span>Customisation options (JSON)</span><textarea value={form.options_json || "[]"} onChange={e => setForm({ ...form, options_json: e.target.value })} /></label>{form.collection === "classic" && <label className="check-field"><input type="checkbox" checked={!!form.age_restricted} onChange={e => setForm({ ...form, age_restricted: e.target.checked })} /> Age restricted</label>}<label className="check-field"><input type="checkbox" checked={!!form.is_active} onChange={e => setForm({ ...form, is_active: e.target.checked })} /> Visible in the collection</label><div className="admin-form-actions"><button className="button button-dark" disabled={busy || uploading}><Save size={15} /> Save product</button>{editing && <button type="button" className="button button-outline" onClick={() => startEdit()}>Cancel edit</button>}</div></form></section><section className="admin-panel"><h2>Product catalogue</h2><div className="admin-product-list">{products.map(product => <article key={product.id}><img src={product.image_url} alt="" /><div><strong>{product.name}</strong><small>{product.collection === "greenhouse" ? "Restricted · sales disabled" : `${money(product.price_kes)} · ${product.stock_qty} in stock`}</small></div><button className="text-button" onClick={() => startEdit(product)}>Edit</button><button className="text-button danger-link" onClick={() => setDeleteCandidate(product)}>Remove</button></article>)}</div></section></div>}
    {tab === "orders" && <section className="admin-panel"><h2>Orders & Pochi verification</h2><p className="admin-explainer">Review each transaction manually. The payment reference alone never marks an order as paid.</p>{sortedOrders.length ? sortedOrders.map(order => <article className="admin-order" key={order.id}><div className="order-top"><strong>Order {order.id.slice(0, 8).toUpperCase()} · {money(order.total_kes)}</strong><span>{stageLabel(order.status)}</span></div><p>{order.customer_name} · {order.phone} · {order.delivery_zone}</p><p>{order.address}</p><p className="order-items">{(order.items || []).map((item: any) => `${item.qty} × ${item.name}${Object.values(item.options || {}).some(Boolean) ? ` (${Object.values(item.options).filter(Boolean).join(", ")})` : ""}`).join(" · ")}</p><p><strong>M-Pesa reference:</strong> {order.payment_reference || "Not submitted"} · {order.payment_status}</p><div className="admin-form-actions">{order.payment_status !== "verified" && <button className="button button-dark button-small" disabled={!order.payment_reference} onClick={() => void orderAction(order.id, "verify_payment")}><Check size={14} /> Verify payment</button>}{order.payment_status === "verified" && <select aria-label="Update order status" value={order.status} onChange={e => void orderAction(order.id, "set_status", e.target.value)}><option value="payment_verified">Payment verified</option><option value="preparing">Preparing</option><option value="ready_for_delivery">Ready for delivery</option><option value="out_for_delivery">Out for delivery</option><option value="delivered">Delivered</option><option value="cancelled">Cancelled</option></select>}</div></article>) : <p className="empty-inline">No orders have arrived yet.</p>}</section>}
    {tab === "customers" && <section className="admin-panel"><div className="panel-heading"><Users /><div><h2>Customers</h2><p>Private account details for order fulfilment.</p></div></div><div className="customer-list">{customers.map(customer => <article key={customer.id}><strong>{customer.full_name || "Grove Street customer"}</strong><span>{customer.email}</span><a href={`tel:${customer.phone}`}>{customer.phone || "No phone saved"}</a><small>Joined {new Date(customer.created_at).toLocaleDateString("en-KE")}</small></article>)}{!customers.length && <p className="empty-inline">No customer accounts yet.</p>}</div></section>}
    {tab === "guide" && <div className="admin-two-col"><section className="admin-panel"><h2>Running the bakery desk</h2><ol className="owner-guide"><li>Sign in with the administrator account provided to the bakery owner. Keep the login private.</li><li>Add or edit Classic Bakery products, prices, stock, ingredients, allergens, options and photos from Products.</li><li>Review new orders and compare each M-Pesa reference with the Pochi payment record before selecting Verify payment. The app then deducts sold stock.</li><li>Move verified orders through Preparing, Ready for delivery, Out for delivery and Delivered. Customers see the same progress in their account.</li><li>Adjust the delivery areas and charges to match current service. Nairobi delivery is quoted separately.</li></ol></section><section className="admin-panel"><h2>Setup, publishing & safeguards</h2><p>Customer accounts and bakery records use the connected Chantan DB. No extra browser keys or payment integrations are configured; Pochi verification is manual.</p><p>Review the sample products, KSh prices and delivery charges before opening orders. Use the Publish control in Chantan when the bakery is ready to share its public site.</p><p>Greenhouse content is clearly labelled and age-restricted. Sales remain disabled until the owner confirms legal eligibility and payment and delivery support.</p><p>Login confirmation emails need a connected mail service. Connect it from Manage → Database → E-mail before requiring email confirmation.</p></section></div>}
    {tab === "delivery" && <div className="admin-two-col"><section className="admin-panel"><div className="panel-heading"><MapPin /><div><h2>Service areas</h2><p>Set delivery charges and mark quoted locations.</p></div></div><div className="zone-list">{zones.map(item => <article key={item.id}><div><strong>{item.name}</strong><small>{item.region} · {item.quote_only ? "Quote separately" : money(item.fee_kes)}</small><input aria-label={`${item.name} delivery charge in KSh`} type="number" min="0" defaultValue={item.fee_kes} onBlur={async e => { const fee = Number(e.target.value); if (fee !== Number(item.fee_kes)) { await supabase.from("delivery_zones").update({ fee_kes: fee }).eq("id", item.id); await load() } }} /></div><label className="check-field"><input type="checkbox" checked={item.active} onChange={async e => { await supabase.from("delivery_zones").update({ active: e.target.checked }).eq("id", item.id); await load() }} /> Active</label></article>)}</div><form className="form-stack zone-form" onSubmit={saveZone}><h3>Add a service area</h3><label className="field"><span>Area name</span><input required value={zoneName} onChange={e => setZoneName(e.target.value)} /></label><label className="field"><span>Region</span><input required value={zoneRegion} onChange={e => setZoneRegion(e.target.value)} /></label><label className="field"><span>Delivery charge (KSh)</span><input type="number" min="0" value={zoneFee} onChange={e => setZoneFee(e.target.value)} /></label><label className="check-field"><input type="checkbox" checked={zoneQuote} onChange={e => setZoneQuote(e.target.checked)} /> Quote delivery separately</label><button className="button button-outline"><Plus size={15} /> Add area</button></form></section><section className="admin-panel"><div className="panel-heading"><Leaf /><div><h2>Greenhouse visibility</h2><p>Age-restricted content remains unavailable for sale.</p></div></div><label className="check-field"><input type="checkbox" checked={greenhouseVisible} onChange={e => setGreenhouseVisible(e.target.checked)} /> Show the Greenhouse notice and catalogue</label><button className="button button-dark" onClick={() => void saveGreenhouseVisibility()}><Save size={15} /> Save visibility</button><div className="legal-warning"><Leaf size={18} /><p>Sales remain disabled in the checkout. Enabling sales requires a separate legal and payment/delivery provider review; age confirmation alone is not eligibility.</p></div><h3>Current service promise</h3><p>Thika CBD: sample KSh 250 · Nearby Thika: sample KSh 350 · selected Nairobi areas: quote separately.</p></section></div>}
  </div></section>
}
