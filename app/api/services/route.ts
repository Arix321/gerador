import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()

  const { data: services, error: sErr } = await supabase
    .from("streaming_services")
    .select("*")
    .order("name")

  if (sErr) return NextResponse.json({ error: sErr.message }, { status: 500 })

  // Get account counts per service
  const { data: accounts, error: aErr } = await supabase
    .from("accounts")
    .select("id, service_id, credential, created_at")

  if (aErr) return NextResponse.json({ error: aErr.message }, { status: 500 })

  const result = (services ?? []).map((s) => {
    const serviceAccounts = (accounts ?? []).filter((a) => a.service_id === s.id)
    return {
      id: s.id,
      name: s.name,
      icon: s.icon,
      color: s.color,
      active: s.active,
      stock: serviceAccounts.length,
      accounts: serviceAccounts.map((a) => ({
        id: a.id,
        credential: a.credential,
      })),
    }
  })

  return NextResponse.json(result)
}

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  const { id, active } = body

  const { error } = await supabase
    .from("streaming_services")
    .update({ active })
    .eq("id", id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
