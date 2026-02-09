"use client"

import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react"
import useSWR, { mutate as globalMutate } from "swr"

// Types
export type KeyType = "diaria" | "semanal" | "mensal" | "vitalicia"

export interface AccessKey {
  id: string
  key: string
  type: KeyType
  createdAt: string
  expiresAt: string | null
  usesLeft: number
  maxUses: number
  active: boolean
}

export interface AccountEntry {
  id: string
  credential: string
}

export interface StreamingService {
  id: string
  name: string
  icon: string
  color: string
  stock: number
  active: boolean
  accounts: AccountEntry[]
}

export interface GenerationRecord {
  id: string
  service: string
  account: string
  generatedAt: string
  keyUsed: string
}

interface AppContextType {
  services: StreamingService[]
  keys: AccessKey[]
  generations: GenerationRecord[]
  activeKey: AccessKey | null
  isDeveloperMode: boolean
  selectedService: string | null
  loading: boolean
  validateKey: (keyStr: string) => boolean
  logout: () => void
  loginDeveloper: (password: string) => boolean
  logoutDeveloper: () => void
  selectService: (id: string | null) => void
  generateAccount: () => Promise<{ success: boolean; message: string; account?: string }>
  addKey: (type: KeyType, maxUses: number) => Promise<AccessKey | null>
  deleteKey: (id: string) => Promise<void>
  addAccount: (serviceId: string, account: string) => Promise<void>
  removeAccount: (serviceId: string, accountId: string) => Promise<void>
  toggleService: (serviceId: string) => Promise<void>
  refreshData: () => Promise<void>
}

const DEV_PASSWORD = "SnowFoxgen077"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

function generateId() {
  return Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
}

function generateKeyString(type: KeyType): string {
  const prefix = type === "diaria" ? "SF-D" : type === "semanal" ? "SF-S" : type === "mensal" ? "SF-M" : "SF-V"
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let result = prefix + "-"
  for (let i = 0; i < 12; i++) {
    if (i > 0 && i % 4 === 0) result += "-"
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

function getExpiration(type: KeyType): string | null {
  if (type === "vitalicia") return null
  const now = new Date()
  if (type === "diaria") now.setDate(now.getDate() + 1)
  if (type === "semanal") now.setDate(now.getDate() + 7)
  if (type === "mensal") now.setMonth(now.getMonth() + 1)
  return now.toISOString()
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const { data: services = [], isLoading: servicesLoading } = useSWR<StreamingService[]>("/api/services", fetcher)
  const { data: keys = [], isLoading: keysLoading } = useSWR<AccessKey[]>("/api/keys", fetcher)
  const { data: generations = [], isLoading: gensLoading } = useSWR<GenerationRecord[]>("/api/generations", fetcher)

  const [activeKey, setActiveKey] = useState<AccessKey | null>(null)
  const [isDeveloperMode, setIsDeveloperMode] = useState(false)
  const [selectedService, setSelectedService] = useState<string | null>(null)

  const loading = servicesLoading || keysLoading || gensLoading

  const refreshData = useCallback(async () => {
    await Promise.all([
      globalMutate("/api/services"),
      globalMutate("/api/keys"),
      globalMutate("/api/generations"),
    ])
  }, [])

  const validateKey = useCallback((keyStr: string) => {
    const found = keys.find((k) => k.key === keyStr.trim() && k.active)
    if (!found) return false
    if (found.expiresAt && new Date(found.expiresAt) < new Date()) return false
    if (found.usesLeft <= 0) return false
    setActiveKey(found)
    return true
  }, [keys])

  const logout = useCallback(() => {
    setActiveKey(null)
  }, [])

  const loginDeveloper = useCallback((password: string) => {
    if (password === DEV_PASSWORD) {
      setIsDeveloperMode(true)
      return true
    }
    return false
  }, [])

  const logoutDeveloper = useCallback(() => {
    setIsDeveloperMode(false)
  }, [])

  const selectService = useCallback((id: string | null) => {
    setSelectedService(id)
  }, [])

  const generateAccount = useCallback(async (): Promise<{ success: boolean; message: string; account?: string }> => {
    if (!activeKey) return { success: false, message: "Nenhuma key ativa. Insira uma key valida." }
    if (!selectedService) return { success: false, message: "Selecione um servico de streaming." }

    const service = services.find((s) => s.id === selectedService)
    if (!service) return { success: false, message: "Servico nao encontrado." }
    if (!service.active) return { success: false, message: "Este servico esta desativado." }
    if (service.stock <= 0) return { success: false, message: "Estoque esgotado para este servico." }

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedService,
          keyId: activeKey.id,
          keyString: activeKey.key,
        }),
      })
      const data = await res.json()

      if (data.success) {
        // Update active key uses locally
        setActiveKey((prev) => prev ? { ...prev, usesLeft: data.newUsesLeft } : null)
        // Refresh all data from DB
        await refreshData()
      }

      return { success: data.success, message: data.message, account: data.account }
    } catch {
      return { success: false, message: "Erro de conexao. Tente novamente." }
    }
  }, [activeKey, selectedService, services, refreshData])

  const addKey = useCallback(async (type: KeyType, maxUses: number): Promise<AccessKey | null> => {
    const newKey = {
      id: generateId(),
      key: generateKeyString(type),
      type,
      expiresAt: getExpiration(type),
      maxUses,
    }

    try {
      await fetch("/api/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newKey),
      })
      await globalMutate("/api/keys")
      return {
        ...newKey,
        createdAt: new Date().toISOString(),
        usesLeft: maxUses,
        active: true,
      }
    } catch {
      return null
    }
  }, [])

  const deleteKey = useCallback(async (id: string) => {
    try {
      await fetch(`/api/keys?id=${id}`, { method: "DELETE" })
      await globalMutate("/api/keys")
    } catch {
      // ignore
    }
  }, [])

  const addAccount = useCallback(async (serviceId: string, account: string) => {
    try {
      await fetch("/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ service_id: serviceId, credential: account }),
      })
      await globalMutate("/api/services")
    } catch {
      // ignore
    }
  }, [])

  const removeAccount = useCallback(async (serviceId: string, accountId: string) => {
    try {
      await fetch(`/api/accounts?id=${accountId}`, { method: "DELETE" })
      await globalMutate("/api/services")
    } catch {
      // ignore
    }
  }, [])

  const toggleService = useCallback(async (serviceId: string) => {
    const service = services.find((s) => s.id === serviceId)
    if (!service) return

    try {
      await fetch("/api/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: serviceId, active: !service.active }),
      })
      await globalMutate("/api/services")
    } catch {
      // ignore
    }
  }, [services])

  // Sync activeKey with latest keys from DB
  useEffect(() => {
    if (activeKey && keys.length > 0) {
      const updated = keys.find((k) => k.id === activeKey.id)
      if (updated) {
        setActiveKey(updated)
      }
    }
  }, [keys, activeKey])

  return (
    <AppContext.Provider
      value={{
        services,
        keys,
        generations,
        activeKey,
        isDeveloperMode,
        selectedService,
        loading,
        validateKey,
        logout,
        loginDeveloper,
        logoutDeveloper,
        selectService,
        generateAccount,
        addKey,
        deleteKey,
        addAccount,
        removeAccount,
        toggleService,
        refreshData,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (!context) throw new Error("useApp must be used within AppProvider")
  return context
}
