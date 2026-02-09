import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from("access_keys")
    .select("*")
    .order("created_at", { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })

  const result = (data ?? []).map((k) => ({
    id: k.id,
    key: k.key,
    type: k.type,
    createdAt: k.created_at,
    expiresAt: k.expires_at,
    usesLeft: k.uses_left,
    maxUses: k.max_uses,
    active: k.active,
  }))

  return NextResponse.json(result)
}

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  const { id, key, type, expiresAt, maxUses } = body

  const { data, error } = await supabase
    .from("access_keys")
    .insert({
      id,
      key,
      type,
      created_at: new Date().toISOString(),
      expires_at: expiresAt,
      uses_left: maxUses,
      max_uses: maxUses,
      active: true,
    })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

export async function PATCH(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  const { id, uses_left } = body

  const { error } = await supabase
    .from("access_keys")
    .update({ uses_left })
    .eq("id", id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}

export async function DELETE(request: Request) {
  const supabase = await createClient()
  const { searchParams } = new URL(request.url)
  const id = searchParams.get("id")

  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 })

  const { error } = await supabase.from("access_keys").delete().eq("id", id)
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ success: true })
}
