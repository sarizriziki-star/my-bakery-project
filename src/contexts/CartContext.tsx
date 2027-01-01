import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react"
import type { BakeryProduct, CartLine } from "@/lib/bakery"

type CartContextValue = {
  lines: CartLine[]
  count: number
  subtotal: number
  add: (product: BakeryProduct, qty?: number, options?: Record<string, string>) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
}
const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = "grove-street-cart-v1"
const lineKey = (line: CartLine) => `${line.product.id}:${JSON.stringify(line.options || {})}`

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]") as CartLine[] } catch { return [] }
  })
  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)) }, [lines])
  const value = useMemo(() => ({
    lines,
    count: lines.reduce((sum, line) => sum + line.qty, 0),
    subtotal: lines.reduce((sum, line) => sum + (Number(line.product.price_kes) || 0) * line.qty, 0),
    add(product: BakeryProduct, qty = 1, options: Record<string, string> = {}) {
      setLines(current => {
        const next: CartLine = { product, qty, options }
        const key = lineKey(next)
        const found = current.find(line => lineKey(line) === key)
        return found ? current.map(line => lineKey(line) === key ? { ...line, qty: Math.min(99, line.qty + qty) } : line) : [...current, next]
      })
    },
    setQty(key: string, qty: number) { setLines(current => qty < 1 ? current.filter(line => lineKey(line) !== key) : current.map(line => lineKey(line) === key ? { ...line, qty: Math.min(99, qty) } : line)) },
    remove(key: string) { setLines(current => current.filter(line => lineKey(line) !== key)) },
    clear() { setLines([]) },
  }), [lines])
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const value = useContext(CartContext)
  if (!value) throw new Error("useCart must be used inside CartProvider")
  return value
}

export { lineKey }
