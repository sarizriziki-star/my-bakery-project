export type BakeryProduct = {
  id: string
  name: string
  slug: string
  description: string
  collection: "classic" | "greenhouse"
  price_kes: number | null
  image_url: string
  ingredients: string
  allergens: string
  stock_qty: number
  is_active: boolean
  age_restricted: boolean
  sales_enabled: boolean
  options: { name: string; values?: string[]; type?: string }[]
}

export type CartLine = {
  product: BakeryProduct
  qty: number
  options: Record<string, string>
}

export const money = (amount: number | null | undefined) =>
  `KSh ${(Number(amount) || 0).toLocaleString("en-KE", { maximumFractionDigits: 0 })}`

export const orderStages = [
  ["payment_awaiting_verification", "Payment awaiting verification"],
  ["payment_verified", "Payment verified"],
  ["preparing", "Preparing"],
  ["ready_for_delivery", "Ready for delivery"],
  ["out_for_delivery", "Out for delivery"],
  ["delivered", "Delivered"],
] as const

export const stageLabel = (status: string) =>
  orderStages.find(([key]) => key === status)?.[1] || status.replace(/_/g, " ")
