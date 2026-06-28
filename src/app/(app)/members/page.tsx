import { createClient } from "@/lib/supabase/server";
import { requireProfile } from "@/lib/auth";
import { VoiceBadge } from "@/components/VoiceBadge";
import { ROLE_LABELS } from "@/lib/constants";
import type { Profile } from "@/lib/types";

export default async function MembersPage() {
  await requireProfile();
  const supabase = await createClient();

  const { data: members } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name");

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Chantres</h1>
      <p className="text-slate-400 mb-8">
        Liste des membres de la chorale et leurs voix.
      </p>

      <ul className="space-y-2">
        {(members as Profile[] | null)?.map((member) => (
          <li
            key={member.id}
            className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 p-4 rounded-xl bg-white/5 border border-white/10"
          >
            <div>
              <p className="font-medium text-white">{member.full_name}</p>
              <p className="text-sm text-slate-500">{member.email}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs px-2 py-0.5 rounded-md bg-white/10 text-slate-300">
                {ROLE_LABELS[member.role]}
              </span>
              {member.voices.length > 0 ? (
                member.voices.map((v) => <VoiceBadge key={v} voice={v} />)
              ) : (
                <span className="text-xs text-slate-500">Voix non renseignées</span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
