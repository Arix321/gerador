"use client"

import { useState } from "react"
import { useApp, type KeyType } from "@/lib/app-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  KeyRound,
  Package,
  History,
  Plus,
  Trash2,
  Power,
  Copy,
  Check,
  Settings2,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { StreamingIcon } from "@/components/streaming-icon"

export function DeveloperDashboard() {
  const {
    services,
    keys,
    generations,
    addKey,
    deleteKey,
    addAccount,
    removeAccount,
    toggleService,
  } = useApp()

  const [activeTab, setActiveTab] = useState<"keys" | "services" | "history">("keys")
  const [newKeyType, setNewKeyType] = useState<KeyType>("diaria")
  const [newKeyUses, setNewKeyUses] = useState("10")
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [newAccountService, setNewAccountService] = useState(services[0]?.id ?? "")
  const [newAccountValue, setNewAccountValue] = useState("")

  const handleAddKey = async () => {
    const uses = parseInt(newKeyUses)
    if (uses > 0) {
      await addKey(newKeyType, uses)
      setNewKeyUses("10")
    }
  }

  const handleCopyKey = (key: string) => {
    navigator.clipboard.writeText(key)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 2000)
  }

  const handleAddAccount = async () => {
    if (newAccountService && newAccountValue.trim()) {
      await addAccount(newAccountService, newAccountValue.trim())
      setNewAccountValue("")
    }
  }

  const keyTypeLabel: Record<string, string> = {
    diaria: "Diaria",
    semanal: "Semanal",
    mensal: "Mensal",
    vitalicia: "Vitalicia",
  }

  const tabs = [
    { id: "keys" as const, label: "Keys", icon: KeyRound },
    { id: "services" as const, label: "Servicos", icon: Package },
    { id: "history" as const, label: "Historico", icon: History },
  ]

  const totalStock = services.reduce((acc, s) => acc + s.stock, 0)
  const activeKeys = keys.filter((k) => k.active && (k.expiresAt === null || new Date(k.expiresAt) > new Date())).length

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-6">
      <div className="mb-8">
        <div className="mb-2 flex items-center gap-2">
          <Settings2 className="h-6 w-6 text-accent" />
          <h2 className="text-2xl font-bold text-foreground">Painel de Desenvolvedor</h2>
        </div>
        <p className="text-muted-foreground">Gerencie keys, servicos e visualize o historico.</p>
      </div>

      {/* Stats cards */}
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="rounded-xl border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Total Keys</p>
          <p className="text-2xl font-bold text-foreground">{keys.length}</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Keys Ativas</p>
          <p className="text-2xl font-bold text-emerald-400">{activeKeys}</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Estoque Total</p>
          <p className="text-2xl font-bold text-accent">{totalStock}</p>
        </div>
        <div className="rounded-xl border border-border/50 bg-card p-4">
          <p className="text-sm text-muted-foreground">Geracoes</p>
          <p className="text-2xl font-bold text-primary">{generations.length}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-lg border border-border/50 bg-secondary/50 p-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              "flex flex-1 items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-medium transition-all",
              activeTab === tab.id
                ? "bg-card text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="h-4 w-4" />
            <span className="hidden md:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Keys Tab */}
      {activeTab === "keys" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-border/50 bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Gerar Nova Key</h3>
            <div className="flex flex-col gap-3 md:flex-row">
              <Select value={newKeyType} onValueChange={(v) => setNewKeyType(v as KeyType)}>
                <SelectTrigger className="border-border/50 bg-background text-foreground md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border/50 bg-card">
                  <SelectItem value="diaria">Diaria</SelectItem>
                  <SelectItem value="semanal">Semanal</SelectItem>
                  <SelectItem value="mensal">Mensal</SelectItem>
                  <SelectItem value="vitalicia">Vitalicia</SelectItem>
                </SelectContent>
              </Select>
              <Input
                type="number"
                placeholder="Numero de usos"
                value={newKeyUses}
                onChange={(e) => setNewKeyUses(e.target.value)}
                className="border-border/50 bg-background text-foreground md:w-40"
              />
              <Button
                onClick={handleAddKey}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Gerar Key
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            {keys.length === 0 ? (
              <div className="rounded-xl border border-border/50 bg-card p-8 text-center">
                <p className="text-muted-foreground">Nenhuma key gerada ainda.</p>
              </div>
            ) : (
              keys.map((k) => {
                const expired = k.expiresAt && new Date(k.expiresAt) < new Date()
                return (
                  <div
                    key={k.id}
                    className={cn(
                      "flex flex-col gap-3 rounded-xl border border-border/50 bg-card p-4 md:flex-row md:items-center md:justify-between",
                      expired && "opacity-50"
                    )}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-2">
                        <code className="font-mono text-sm text-foreground">{k.key}</code>
                        <button
                          type="button"
                          onClick={() => handleCopyKey(k.key)}
                          className="text-muted-foreground hover:text-foreground"
                        >
                          {copiedKey === k.key ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-muted-foreground">
                        <span className="rounded bg-secondary px-1.5 py-0.5 font-medium">
                          {keyTypeLabel[k.type]}
                        </span>
                        <span>Usos: {k.usesLeft}/{k.maxUses}</span>
                        {expired ? (
                          <span className="text-destructive">Expirada</span>
                        ) : (
                          <span className="text-emerald-400">Ativa</span>
                        )}
                      </div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteKey(k.id)}
                      className="self-end text-muted-foreground hover:text-destructive md:self-auto"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* Services Tab */}
      {activeTab === "services" && (
        <div className="space-y-6">
          <div className="rounded-xl border border-border/50 bg-card p-6">
            <h3 className="mb-4 text-lg font-semibold text-foreground">Adicionar Conta</h3>
            <div className="flex flex-col gap-3 md:flex-row">
              <Select value={newAccountService} onValueChange={setNewAccountService}>
                <SelectTrigger className="border-border/50 bg-background text-foreground md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="border-border/50 bg-card">
                  {services.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                placeholder="email@exemplo.com:senha123"
                value={newAccountValue}
                onChange={(e) => setNewAccountValue(e.target.value)}
                className="flex-1 border-border/50 bg-background font-mono text-sm text-foreground"
              />
              <Button
                onClick={handleAddAccount}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                <Plus className="mr-1.5 h-4 w-4" />
                Adicionar
              </Button>
            </div>
          </div>

          <div className="space-y-4">
            {services.map((service) => (
              <div
                key={service.id}
                className="rounded-xl border border-border/50 bg-card p-5"
              >
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-lg"
                      style={{ backgroundColor: `${service.color}20`, color: service.color }}
                    >
                      <StreamingIcon icon={service.icon} className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{service.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Estoque: {service.stock} contas
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleService(service.id)}
                    className={cn(
                      "gap-1.5",
                      service.active
                        ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-400"
                        : "border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                    )}
                  >
                    <Power className="h-3.5 w-3.5" />
                    {service.active ? "Ativo" : "Desativado"}
                  </Button>
                </div>

                {service.accounts.length > 0 && (
                  <div className="max-h-40 space-y-1.5 overflow-y-auto">
                    {service.accounts.map((account) => (
                      <div
                        key={account.id}
                        className="flex items-center justify-between rounded-lg bg-secondary/50 px-3 py-2"
                      >
                        <code className="truncate font-mono text-xs text-muted-foreground">
                          {account.credential}
                        </code>
                        <button
                          type="button"
                          onClick={() => removeAccount(service.id, account.id)}
                          className="ml-2 flex-shrink-0 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="space-y-3">
          {generations.length === 0 ? (
            <div className="rounded-xl border border-border/50 bg-card p-8 text-center">
              <History className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
              <p className="text-muted-foreground">Nenhuma geracao registrada ainda.</p>
            </div>
          ) : (
            generations.map((gen) => (
              <div
                key={gen.id}
                className="flex flex-col gap-2 rounded-xl border border-border/50 bg-card p-4 md:flex-row md:items-center md:justify-between"
              >
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">{gen.service}</span>
                  </div>
                  <code className="font-mono text-xs text-accent">{gen.account}</code>
                </div>
                <div className="flex flex-col items-end gap-0.5 text-xs text-muted-foreground">
                  <span>{new Date(gen.generatedAt).toLocaleString("pt-BR")}</span>
                  <span className="font-mono">{gen.keyUsed}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  )
}
