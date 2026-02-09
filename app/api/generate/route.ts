import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function POST(request: Request) {
  const supabase = await createClient()
  const body = await request.json()
  const { serviceId, keyId, keyString } = body

  // Validate key
  const { data: keyData, error: keyErr } = await supabase
    .from("access_keys")
    .select("*")
    .eq("id", keyId)
    .single()

  if (keyErr || !keyData) {
    return NextResponse.json({ success: false, message: "Key invalida." }, { status: 400 })
  }
  if (!keyData.active) {
    return NextResponse.json({ success: false, message: "Key desativada." }, { status: 400 })
  }
  if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
    return NextResponse.json({ success: false, message: "Sua key expirou." }, { status: 400 })
  }
  if (keyData.uses_left <= 0) {
    return NextResponse.json({ success: false, message: "Sua key nao tem mais usos disponiveis." }, { status: 400 })
  }

  // Validate service
  const { data: service, error: sErr } = await supabase
    .from("streaming_services")
    .select("*")
    .eq("id", serviceId)
    .single()

  if (sErr || !service) {
    return NextResponse.json({ success: false, message: "Servico nao encontrado." }, { status: 400 })
  }
  if (!service.active) {
    return NextResponse.json({ success: false, message: "Este servico esta desativado." }, { status: 400 })
  }

  // Get one account
  const { data: accounts, error: aErr } = await supabase
    .from("accounts")
    .select("*")
    .eq("service_id", serviceId)
    .limit(1)

  if (aErr || !accounts || accounts.length === 0) {
    return NextResponse.json({ success: false, message: "Estoque esgotado para este servico." }, { status: 400 })
  }

  const account = accounts[0]

  // Delete the account from stock
  await supabase.from("accounts").delete().eq("id", account.id)

  // Decrement key uses
  await supabase
    .from("access_keys")
    .update({ uses_left: keyData.uses_left - 1 })
    .eq("id", keyId)

  // Record generation
  const genId = Math.random().toString(36).substring(2, 10) + Date.now().toString(36)
  await supabase.from("generations").insert({
    id: genId,
    service_name: service.name,
    account: account.credential,
    generated_at: new Date().toISOString(),
    key_used: keyString,
  })

  return NextResponse.json({
    success: true,
    message: "Conta gerada com sucesso!",
    account: account.credential,
    newUsesLeft: keyData.uses_left - 1,
  })
}
