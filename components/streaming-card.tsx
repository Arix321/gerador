"use client"

import { useApp } from "@/lib/app-context"
import { cn } from "@/lib/utils"
import { StreamingIcon } from "@/components/streaming-icon"
import { Package } from "lucide-react"

interface StreamingCardProps {
  service: {
    id: string
    name: string
    icon: string
    color: string
    stock: number
    active: boolean
  }
}

export function StreamingCard({ service }: StreamingCardProps) {
  const { selectedService, selectService, activeKey } = useApp()
  const isSelected = selectedService === service.id
  const isDisabled = !service.active || service.stock === 0

  return (
    <button
      type="button"
      onClick={() => {
        if (!isDisabled) selectService(isSelected ? null : service.id)
      }}
      disabled={isDisabled}
      className={cn(
        "group relative flex flex-col items-center gap-3 rounded-xl border p-5 transition-all duration-200",
        isSelected
          ? "border-primary bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border/50 bg-card hover:border-border hover:bg-card/80",
        isDisabled && "cursor-not-allowed opacity-40"
      )}
    >
      <div
        className="flex h-14 w-14 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105"
        style={{ backgroundColor: `${service.color}20`, color: service.color }}
      >
        <StreamingIcon icon={service.icon} className="h-7 w-7" />
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <span className="text-sm font-semibold text-foreground">{service.name}</span>
        <div className="flex items-center gap-1.5">
          <Package className="h-3.5 w-3.5 text-muted-foreground" />
          <span
            className={cn(
              "text-xs font-medium",
              service.stock > 5
                ? "text-emerald-400"
                : service.stock > 0
                  ? "text-amber-400"
                  : "text-destructive"
            )}
          >
            {`Restam: ${service.stock}`}
          </span>
        </div>
      </div>

      {/* Stock bar */}
      <div className="h-1 w-full overflow-hidden rounded-full bg-secondary">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min((service.stock / 20) * 100, 100)}%`,
            backgroundColor: service.stock > 5 ? "#34d399" : service.stock > 0 ? "#fbbf24" : "#ef4444",
          }}
        />
      </div>

      {isSelected && (
        <div className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-primary shadow-lg shadow-primary/50" />
      )}

      {!service.active && (
        <div className="absolute inset-0 flex items-center justify-center rounded-xl bg-background/60">
          <span className="text-xs font-medium text-muted-foreground">Desativado</span>
        </div>
      )}
    </button>
  )
}
