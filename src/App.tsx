import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Route, Routes } from "react-router-dom"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { Toaster } from "@/components/ui/toaster"
import { TooltipProvider } from "@/components/ui/tooltip"
import ScrollToTop from "./components/ScrollToTop"
import { SiteShell } from "./components/SiteShell"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { CartProvider } from "./contexts/CartContext"
import Index from "./pages/Index"
import { CollectionPage } from "./pages/CollectionPage"
import ProductPage from "./pages/ProductPage"
import AccountPage from "./pages/AccountPage"
import CartPage from "./pages/CartPage"
import CheckoutPage from "./pages/CheckoutPage"
import TrackingPage from "./pages/TrackingPage"
import InfoPage from "./pages/InfoPage"
import AdminPage from "./pages/AdminPage"
import NotFound from "./pages/NotFound"

const queryClient = new QueryClient()

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster /><Sonner />
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes><Route element={<SiteShell />}>
            <Route path="/" element={<Index />} />
            <Route path="/classic" element={<CollectionPage collection="classic" />} />
            <Route path="/greenhouse" element={<CollectionPage collection="greenhouse" />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/account" element={<AccountPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
            <Route path="/track" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
            <Route path="/about" element={<InfoPage />} />
            <Route path="/contact" element={<InfoPage />} />
            <Route path="/faq" element={<InfoPage />} />
            <Route path="/policies" element={<InfoPage />} />
            <Route path="/admin" element={<ProtectedRoute admin><AdminPage /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Route></Routes>
        </BrowserRouter>
      </CartProvider>
    </TooltipProvider>
  </QueryClientProvider>
)

export default App
