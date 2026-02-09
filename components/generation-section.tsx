"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { Button } from "@/components/ui/button"
import { Loader2, Sparkles, Copy, Check, AlertCircle, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"

export function GenerationSection() {
  const { activeKey, selectedService, services, generateAccount } = useApp()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ success: boolean; message: string; account?: string } | null>(null)
  const [copied, setCopied] = useState(false)

  const service = services.find((s) => s.id === selectedService)
  const canGenerate = activeKey && selectedService && service?.active && (service?.stock ?? 0) > 0

  const handleGenerate = async () => {
    setLoading(true)
    setResult(null)
    const res = await generateAccount()
    setResult(res)
    setLoading(false)
  }

  const handleCopy = () => {
    if (result?.account) {
      navigator.clipboard.writeText(result.account)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 md:px-6">
      <div className="rounded-2xl border border-border/50 bg-card p-6 md:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">Gerar Conta</h2>
            <p className="text-sm text-muted-foreground">
              {selectedService
                ? `Servico selecionado: ${service?.name}`
                : "Selecione um servico acima para continuar"}
            </p>
          </div>
        </div>

        <Button
          onClick={handleGenerate}
          disabled={!canGenerate || loading}
          className={cn(
            "h-12 w-full text-base font-semibold",
            canGenerate
              ? "bg-primary text-primary-foreground hover:bg-primary/90"
              : "bg-secondary text-muted-foreground"
          )}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              Gerando...
            </>
          ) : (
            <>
              <Sparkles className="mr-2 h-5 w-5" />
              Gerar Streaming
            </>
          )}
        </Button>

        {!activeKey && (
          <p className="mt-3 text-center text-sm text-muted-foreground">
            Insira uma key valida para desbloquear o gerador.
          </p>
        )}

        {result && (
          <div
            className={cn(
              "mt-6 rounded-xl border p-4",
              result.success
                ? "border-emerald-500/30 bg-emerald-500/5"
                : "border-destructive/30 bg-destructive/5"
            )}
          >
            <div className="flex items-start gap-3">
              {result.success ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-emerald-400" />
              ) : (
                <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" />
              )}
              <div className="flex-1">
                <p
                  className={cn(
                    "text-sm font-medium",
                    result.success ? "text-emerald-400" : "text-destructive"
                  )}
                >
                  {result.message}
                </p>
                {result.account && (
                  <div className="mt-3 flex items-center gap-2 rounded-lg bg-background p-3">
                    <code className="flex-1 break-all font-mono text-sm text-accent">
                      {result.account}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopy}
                      className="flex-shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-emerald-400" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
