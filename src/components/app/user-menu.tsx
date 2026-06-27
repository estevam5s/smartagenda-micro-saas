"use client";
import { useTheme } from "next-themes";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import { Sun, Moon, Monitor, LogOut, User, CreditCard } from "lucide-react";
export function UserMenu({ profile }: { profile: any }) {
  const { theme, setTheme } = useTheme();
  const initials = (profile?.full_name || profile?.email || "U").slice(0, 2).toUpperCase();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-muted">
        <Avatar className="h-7 w-7"><AvatarImage src={profile?.avatar_url} /><AvatarFallback>{initials}</AvatarFallback></Avatar>
        <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold leading-tight">{profile?.full_name || "Usuário"}</p><p className="truncate text-[11px] text-muted-foreground">{profile?.email}</p></div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuLabel className="font-normal"><p className="text-sm font-semibold">{profile?.full_name}</p><p className="text-xs text-muted-foreground">{profile?.email}</p></DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild><Link href="/app/settings"><User className="h-4 w-4" /> Perfil</Link></DropdownMenuItem>
        <DropdownMenuItem asChild><Link href="/app/billing"><CreditCard className="h-4 w-4" /> Plano & faturamento</Link></DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel className="text-xs text-muted-foreground">Tema</DropdownMenuLabel>
        <div className="flex gap-1 px-1.5 pb-1">{[{ id: "light", icon: Sun }, { id: "dark", icon: Moon }, { id: "system", icon: Monitor }].map(({ id, icon: Icon }) => (
          <button key={id} onClick={() => setTheme(id)} className={`flex flex-1 items-center justify-center rounded-md border py-1.5 ${theme === id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground"}`}><Icon className="h-4 w-4" /></button>
        ))}</div>
        <DropdownMenuSeparator />
        <form action="/auth/signout" method="post"><button type="submit" className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-sm text-destructive hover:bg-muted"><LogOut className="h-4 w-4" /> Sair</button></form>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
