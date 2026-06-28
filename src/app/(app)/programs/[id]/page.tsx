import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canEdit } from "@/lib/constants";
import { ProgramEditor } from "@/components/ProgramEditor";
import type { Profile, Program, ProgramItem } from "@/lib/types";
import { ArrowLeft, Calendar } from "lucide-react";

function formatDate(date: string | null) {
  if (!date) return null;
  return new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function ProgramPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: program } = await supabase
    .from("programs")
    .select("*")
    .eq("id", id)
    .single();

  if (!program) notFound();

  const { data: items } = await supabase
    .from("program_items")
    .select(`
      *,
      leader:profiles!program_items_leader_id_fkey(*),
      backups:program_item_backups(
        *,
        profile:profiles(*)
      )
    `)
    .eq("program_id", id)
    .order("position");

  const { data: members } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name");

  const editable = canEdit(profile.role);

  return (
    <div>
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white mb-6 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        Retour aux programmes
      </Link>

      <header className="mb-8">
        <h1 className="text-2xl font-bold text-white">{(program as Program).title}</h1>
        {(program as Program).event_date && (
          <p className="flex items-center gap-1.5 text-slate-400 mt-2">
            <Calendar className="w-4 h-4" />
            {formatDate((program as Program).event_date)}
          </p>
        )}
        {(program as Program).description && (
          <p className="text-slate-400 mt-2">{(program as Program).description}</p>
        )}
        {!editable && (
          <p className="text-xs text-slate-500 mt-3">
            Mode consultation — seuls les dirigeants peuvent modifier.
          </p>
        )}
      </header>

      <ProgramEditor
        program={program as Program}
        initialItems={(items ?? []) as ProgramItem[]}
        members={(members ?? []) as Profile[]}
        editable={editable}
      />
    </div>
  );
}
