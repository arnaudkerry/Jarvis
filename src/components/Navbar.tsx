import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { NotificationBell } from "@/components/NotificationBell";
import { ROLE_LABELS, canEdit } from "@/lib/constants";
import type { Profile } from "@/lib/types";
import { Music2, Users, User, LogOut } from "lucide-react";

async function SignOutButton() {
  return (
    <form action="/auth/signout" method="post">
      <button
        type="submit"
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-400 hover:text-white hover:bg-white/10 transition"
      >
        <LogOut className="w-4 h-4" />
        Déconnexion
      </button>
    </form>
  );
}

export function Navbar({ profile }: { profile: Profile }) {
  return (
    <header className="border-b border-white/10 bg-slate-900/80 backdrop-blur sticky top-0 z-50">
      <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-white font-semibold">
          <Music2 className="w-5 h-5 text-amber-400" />
          Jarvis
        </Link>

        <nav className="flex items-center gap-1">
          <Link
            href="/members"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Chantres</span>
          </Link>
          <Link
            href="/profile"
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm text-slate-300 hover:text-white hover:bg-white/10 transition"
          >
            <User className="w-4 h-4" />
            <span className="hidden sm:inline">Profil</span>
          </Link>
          <NotificationBell userId={profile.id} />
          <SignOutButton />
        </nav>
      </div>

      <div className="max-w-5xl mx-auto px-4 pb-2">
        <p className="text-xs text-slate-500">
          {profile.full_name} · {ROLE_LABELS[profile.role]}
          {canEdit(profile.role) && " · droits de modification"}
        </p>
      </div>
    </header>
  );
}

export async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return children;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!profile) return children;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-indigo-950 text-white">
      <Navbar profile={profile as Profile} />
      <main className="max-w-5xl mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
