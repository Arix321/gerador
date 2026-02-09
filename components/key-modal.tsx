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
import { KeyRound, AlertCircle, CheckCircle2, Clock, Hash } from "lucide-react"
import { cn } from "@/lib/utils"

interface KeyModalProps {
  open: boolean
  onClose: () => void
}

export function KeyModal({ open, onClose }: KeyModalProps) {
  const { validateKey, activeKey } = useApp()
  const [keyInput, setKeyInput] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!keyInput.trim()) {
      setError("Digite uma key valida.")
      return
    }
    setLoading(true)
    setError("")
    await new Promise((r) => setTimeout(r, 800))
    const success = validateKey(keyInput)
    if (success) {
      setKeyInput("")
      onClose()
    } else {
      setError("Key invalida, expirada ou sem usos restantes.")
    }
    setLoading(false)
  }

  const getTimeRemaining = () => {
    if (!activeKey?.expiresAt) return "Vitalicia"
    const diff = new Date(activeKey.expiresAt).getTime() - Date.now()
    if (diff <= 0) return "Expirada"
    const hours = Math.floor(diff / 3600000)
    const minutes = Math.floor((diff % 3600000) / 60000)
    if (hours > 24) return `${Math.floor(hours / 24)}d ${hours % 24}h`
    return `${hours}h ${minutes}m`
  }

  const keyTypeLabel: Record<string, string> = {
    diaria: "Diaria",
    semanal: "Semanal",
    mensal: "Mensal",
    vitalicia: "Vitalicia",
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="border-border/50 bg-card sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <KeyRound className="h-5 w-5 text-primary" />
            Inserir Key de Acesso
          </DialogTitle>
          <DialogDescription className="text-muted-foreground">
            Insira sua key para desbloquear o gerador de contas.
          </DialogDescription>
        </DialogHeader>

        {activeKey ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <div className="mb-3 flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                <span className="font-semibold text-emerald-400">Key Ativa</span>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Tipo</span>
                  <span className="font-medium text-foreground">
                    {keyTypeLabel[activeKey.type]}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    Tempo restante
                  </span>
                  <span className="font-medium text-foreground">{getTimeRemaining()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Hash className="h-3.5 w-3.5" />
                    Usos restantes
                  </span>
                  <span className="font-medium text-foreground">{activeKey.usesLeft}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="space-y-2">
              <Input
                placeholder="SF-X-XXXX-XXXX-XXXX"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value)
                  setError("")
                }}
                onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                className="h-11 border-border/50 bg-background font-mono text-foreground placeholder:text-muted-foreground"
              />
              {error && (
                <div className="flex items-center gap-1.5 text-sm text-destructive">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {error}
                </div>
              )}
            </div>

            <div className="rounded-lg bg-secondary/50 p-3">
              <p className="text-xs text-muted-foreground">
                As keys possuem tipos diferentes: Diaria, Semanal, Mensal e Vitalicia.
                Cada uma possui um tempo de validade e numero de usos limitado.
              </p>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={loading}
              className="h-11 w-full bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {loading ? "Validando..." : "Validar Key"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
