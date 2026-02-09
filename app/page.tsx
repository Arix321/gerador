"use client"

import { AppProvider, useApp } from "@/lib/app-context"
import { Header } from "@/components/header"
import { HeroSection } from "@/components/hero-section"
import { GenerationSection } from "@/components/generation-section"
import { DeveloperDashboard } from "@/components/developer-dashboard"
import { Footer } from "@/components/footer"

function PageContent() {
  const { isDeveloperMode, loading } = useApp()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          <p className="text-sm text-muted-foreground">Carregando dados...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        <HeroSection />
        <GenerationSection />
        {isDeveloperMode && (
          <div className="border-t border-border/50">
            <DeveloperDashboard />
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}

export default function Home() {
  return (
    <AppProvider>
      <PageContent />
    </AppProvider>
  )
}
