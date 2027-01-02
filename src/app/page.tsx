import { ScrollFX } from "@/components/landing/scroll-fx";
import { Landing } from "@/components/landing/landing";
import { createClient } from "@/lib/supabase/server";
export default async function HomePage() {
  const supabase = createClient();
  const [{ data: plans }, { data: { user } }] = await Promise.all([
    supabase.from("plans").select("slug,name,description,price_monthly,price_yearly,features,is_featured").eq("is_active", true).order("sort_order"),
    supabase.auth.getUser(),
  ]);
  return (<><ScrollFX /><Landing plans={(plans as any) ?? []} isAuthed={!!user} /></>);
}
