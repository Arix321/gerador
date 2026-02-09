"use client"

import { Zap } from "lucide-react"

export function Footer() {
  return (
    <footer className="border-t border-border/50 bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 md:flex-row md:justify-between md:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold text-foreground">SnowFox</span>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Este site e apenas para fins educacionais. Todos os direitos reservados.
        </p>
        <p className="text-xs text-muted-foreground">
          {"SnowFox Generator \u00A9 2026"}
        </p>
      </div>
    </footer>
  )
}
