import { createRoot } from "react-dom/client"
import App from "./App.tsx"
import { AuthProvider } from "./contexts/AuthContext"
import "./index.css"
import "./lib/i18n"

createRoot(document.getElementById("root")!).render(<AuthProvider><App /></AuthProvider>)
