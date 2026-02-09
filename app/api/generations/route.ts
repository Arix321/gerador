import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("generations")
    .select("*")
    .order("generated_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const result = (data ?? []).map((g) => ({
    id: g.id,
    service: g.service_name,
    account: g.account,
    generatedAt: g.generated_at,
    keyUsed: g.key_used,
  }))

  return NextResponse.json(result)
}
