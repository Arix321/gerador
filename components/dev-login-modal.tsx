"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Code2, AlertCircle, Eye, EyeOff } from "lucide-react"

interface DevLoginModalProps {
  open: boolean
  onClose: () => void
}

export function DevLoginModal({ open, onClose }: DevLoginModalProps) {
  const { loginDeveloper } = useApp()
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async () => {
    if (!password.trim()) {
      setError("Digite a senha.")
      return
    }
    setLoading(true)
    setError("")
    await new Promise((r) => setTimeout(r, 600))
    const success = loginDeveloper(password)
    if (success) {
      setPassword("")
      onClose()
    } else {
      setError("Senha incorreta.")
    }
    setLoading(false)
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="border-border/50 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Code2 className="h-5 w-5 text-accent" />
            Modo Desenvolvedor
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Insira a senha de acesso ao painel de desenvolvedor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="Senha de acesso"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                setError("")
              }}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              className="h-11 border-border/50 bg-background pr-10 text-foreground placeholder:text-muted-foreground"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>

          {error && (
            <div className="flex items-center gap-1.5 text-sm text-destructive">
              <AlertCircle className="h-3.5 w-3.5" />
              {error}
            </div>
          )}

          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="h-11 w-full bg-accent text-accent-foreground hover:bg-accent/90"
          >
            {loading ? "Autenticando..." : "Entrar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
