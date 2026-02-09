import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()

  // Bulk insert: { service_id, credentials: string[] }
  if (Array.isArray(body.credentials)) {
    const { service_id, credentials } = body
    const rows = credentials
      .map((c: string) => c.trim())
      .filter((c: string) => c.length > 0)
      .map((credential: string) => ({ service_id, credential }))

    if (rows.length === 0) {
      return NextResponse.json({ error: "Nenhuma conta valida fornecida." }, { status: 400 })
    }

    const { data, error } = await supabase
      .from("accounts")
      .insert(rows)
      .select()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ inserted: data?.length ?? 0, data })
  }

  // Single insert: { service_id, credential }
  const { service_id, credential } = body

  const { data, error } = await supabase
    .from("accounts")
    .insert({ service_id, credential })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const { error } = await supabase.from("accounts").delete().eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
