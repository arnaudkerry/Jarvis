"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { VOICES, VOICE_LABELS, ROLE_LABELS } from "@/lib/constants";
import { VoiceBadge } from "@/components/VoiceBadge";
import type { Profile, VoiceType, UserRole } from "@/lib/types";

export function ProfileForm({
  profile,
  isAdmin,
}: {
  profile: Profile;
  isAdmin: boolean;
}) {
  const [fullName, setFullName] = useState(profile.full_name);
  const [voices, setVoices] = useState<VoiceType[]>(profile.voices);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  function toggleVoice(voice: VoiceType) {
    setVoices((prev) =>
      prev.includes(voice) ? prev.filter((v) => v !== voice) : [...prev, voice]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaved(false);

    const supabase = createClient();
    await supabase
      .from("profiles")
      .update({ full_name: fullName, voices })
      .eq("id", profile.id);

    setLoading(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-lg">
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Nom complet
        </label>
        <input
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Email
        </label>
        <input
          value={profile.email}
          disabled
          className="w-full px-4 py-2.5 rounded-lg bg-white/5 border border-white/5 text-slate-400 cursor-not-allowed"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1.5">
          Rôle
        </label>
        <p className="text-white">{ROLE_LABELS[profile.role]}</p>
        {!isAdmin && (
          <p className="text-xs text-slate-500 mt-1">
            Seul un administrateur peut modifier les rôles.
          </p>
        )}
      </div>

      <fieldset>
        <legend className="block text-sm font-medium text-slate-300 mb-2">
          Voix que vous pouvez chanter
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {VOICES.map((voice) => (
            <label
              key={voice}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition ${
                voices.includes(voice)
                  ? "bg-amber-500/20 border-amber-500/40 text-amber-200"
                  : "bg-white/5 border-white/10 text-slate-300 hover:bg-white/10"
              }`}
            >
              <input
                type="checkbox"
                checked={voices.includes(voice)}
                onChange={() => toggleVoice(voice)}
                className="sr-only"
              />
              {VOICE_LABELS[voice]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-3">
        <button
          type="submit"
          disabled={loading}
          className="px-5 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold transition disabled:opacity-50"
        >
          {loading ? "Enregistrement…" : "Enregistrer"}
        </button>
        {saved && <span className="text-sm text-emerald-400">Profil mis à jour</span>}
      </div>
    </form>
  );
}

export function RoleManager({ members }: { members: Profile[] }) {
  const [list, setList] = useState(members);

  async function updateRole(id: string, role: UserRole) {
    const supabase = createClient();
    await supabase.from("profiles").update({ role }).eq("id", id);
    setList((prev) => prev.map((m) => (m.id === id ? { ...m, role } : m)));
  }

  return (
    <div className="mt-12 pt-8 border-t border-white/10">
      <h2 className="text-lg font-semibold text-white mb-4">Gestion des rôles</h2>
      <ul className="space-y-2">
        {list.map((member) => (
          <li
            key={member.id}
            className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/10"
          >
            <div>
              <p className="font-medium text-white">{member.full_name}</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {member.voices.map((v) => (
                  <VoiceBadge key={v} voice={v} />
                ))}
              </div>
            </div>
            <select
              value={member.role}
              onChange={(e) => updateRole(member.id, e.target.value as UserRole)}
              className="text-sm px-2 py-1 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none"
            >
              <option value="member">Chantre</option>
              <option value="leader">Dirigeant</option>
              <option value="admin">Administrateur</option>
            </select>
          </li>
        ))}
      </ul>
    </div>
  );
}
