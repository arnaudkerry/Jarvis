import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { canEdit } from "@/lib/constants";
import type { Program } from "@/lib/types";
import { Calendar, ChevronRight, Plus } from "lucide-react";

function formatDate(date: string | null) {
  if (!date) return null;
  return new Date(date + "T12:00:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function HomePage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const { data: programs } = await supabase
    .from("programs")
    .select("*")
    .order("event_date", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  const editable = canEdit(profile.role);

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Programmes</h1>
          <p className="text-slate-400 mt-1">
            {editable
              ? "Créez et gérez les listes de chants de la chorale"
              : "Consultez les programmes à venir"}
          </p>
        </div>
        {editable && (
          <Link
            href="/programs/new"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold text-sm transition"
          >
            <Plus className="w-4 h-4" />
            Nouveau programme
          </Link>
        )}
      </div>

      {!programs?.length ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
          <p className="text-slate-400">Aucun programme pour le moment.</p>
          {editable && (
            <Link
              href="/programs/new"
              className="inline-block mt-4 text-amber-400 hover:text-amber-300 text-sm"
            >
              Créer le premier programme →
            </Link>
          )}
        </div>
      ) : (
        <ul className="space-y-3">
          {(programs as Program[]).map((program) => (
            <li key={program.id}>
              <Link
                href={`/programs/${program.id}`}
                className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-white/20 transition group"
              >
                <div>
                  <h2 className="font-semibold text-white group-hover:text-amber-200 transition">
                    {program.title}
                  </h2>
                  {program.event_date && (
                    <p className="flex items-center gap-1.5 text-sm text-slate-400 mt-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDate(program.event_date)}
                    </p>
                  )}
                  {program.description && (
                    <p className="text-sm text-slate-500 mt-1 line-clamp-1">
                      {program.description}
                    </p>
                  )}
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-amber-400 transition" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
