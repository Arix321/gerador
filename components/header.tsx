"use client"

import { useState } from "react"
import { useApp } from "@/lib/app-context"
import { KeyModal } from "@/components/key-modal"
import { DevLoginModal } from "@/components/dev-login-modal"
import { KeyRound, Code2, LogOut, Shield, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"

export function Header() {
  const { activeKey, isDeveloperMode, logout, logoutDeveloper } = useApp()
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [showDevModal, setShowDevModal] = useState(false)

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
              <Zap className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              SnowFox
            </span>
          </div>

          <div className="flex items-center gap-2">
            {activeKey ? (
              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-sm text-emerald-400 md:flex">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Key Ativa</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={logout}
                  className="text-muted-foreground hover:text-foreground"
                >
                  <LogOut className="mr-1.5 h-4 w-4" />
                  <span className="hidden md:inline">Sair</span>
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowKeyModal(true)}
                className="border-primary/30 text-primary hover:bg-primary/10 hover:text-primary"
              >
                <KeyRound className="mr-1.5 h-4 w-4" />
                Inserir Key
              </Button>
            )}

            {isDeveloperMode ? (
              <Button
                variant="ghost"
                size="sm"
                onClick={logoutDeveloper}
                className="text-accent hover:text-accent"
              >
                <Code2 className="mr-1.5 h-4 w-4" />
                <span className="hidden md:inline">Sair do Dev</span>
              </Button>
            ) : (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDevModal(true)}
                className="text-muted-foreground hover:text-foreground"
              >
                <Code2 className="mr-1.5 h-4 w-4" />
                <span className="hidden md:inline">Modo Desenvolvedor</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      <KeyModal open={showKeyModal} onClose={() => setShowKeyModal(false)} />
      <DevLoginModal open={showDevModal} onClose={() => setShowDevModal(false)} />
    </>
  )
}
