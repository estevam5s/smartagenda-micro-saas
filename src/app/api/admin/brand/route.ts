import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createSb } from "@supabase/supabase-js";
export const dynamic = "force-dynamic";
const NUM = ["logo_site_px","logo_login_px","logo_dashboard_px","logo_admin_px","logo_stripe_px","favicon_px"];
const TXT = ["company_name","company_email","company_phone","company_address","company_cnpj"];
function svc() { return createSb(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } }); }
async function gate() { const supabase = createClient(); const { data: { user } } = await supabase.auth.getUser(); const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "").toLowerCase(); return user && (user.email||"").toLowerCase() === adminEmail ? user : null; }
export async function GET() { if (!(await gate())) return NextResponse.json({ error: "forbidden" }, { status: 403 }); const { data } = await svc().from("brand_settings").select("*").eq("id", 1).maybeSingle(); return NextResponse.json({ settings: data || {} }); }
export async function POST(req: Request) { if (!(await gate())) return NextResponse.json({ error: "forbidden" }, { status: 403 }); const b = await req.json().catch(() => ({})); const patch: any = { id: 1, updated_at: new Date().toISOString() }; for (const k of NUM) if (b[k] != null && b[k] !== "") patch[k] = Math.max(8, Math.min(512, parseInt(b[k], 10) || 0)); for (const k of TXT) if (b[k] != null) patch[k] = String(b[k]).slice(0, 300); const { error } = await svc().from("brand_settings").upsert(patch, { onConflict: "id" }); if (error) return NextResponse.json({ error: error.message }, { status: 500 }); return NextResponse.json({ ok: true }); }
