"use client"

import { useApp } from "@/lib/app-context"
import { StreamingCard } from "@/components/streaming-card"

export function HeroSection() {
  const { services } = useApp()

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 md:px-6 md:py-24">
      <div className="mb-12 flex flex-col items-center text-center md:mb-16">
        <div className="mb-4 inline-flex items-center rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary">
          Gerador Automatico
        </div>
        <h1 className="mb-4 max-w-3xl text-balance text-3xl font-bold tracking-tight text-foreground md:text-5xl lg:text-6xl">
          Gere contas de streaming de forma{" "}
          <span className="text-primary">rapida</span> e{" "}
          <span className="text-accent">automatica</span>
        </h1>
        <p className="max-w-xl text-pretty text-base text-muted-foreground md:text-lg">
          Acesse os melhores servicos de streaming com apenas um clique.
          Insira sua key e comece a gerar agora mesmo.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
        {services.map((service) => (
          <StreamingCard key={service.id} service={service} />
        ))}
      </div>
    </section>
  )
}
