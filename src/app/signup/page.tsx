"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { VOICES, VOICE_LABELS } from "@/lib/constants";
import type { VoiceType } from "@/lib/types";
import { Music2 } from "lucide-react";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [voices, setVoices] = useState<VoiceType[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function toggleVoice(voice: VoiceType) {
    setVoices((prev) =>
      prev.includes(voice) ? prev.filter((v) => v !== voice) : [...prev, voice]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    let data;
    let authError;

    try {
      ({ data, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      }));
    } catch {
      setError(
        "Impossible de contacter Supabase. Vérifiez NEXT_PUBLIC_SUPABASE_URL dans .env.local (format : https://xxxxx.supabase.co), puis redémarrez le serveur."
      );
      setLoading(false);
      return;
    }

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (data.user && voices.length > 0) {
      await supabase.from("profiles").update({ voices }).eq("id", data.user.id);
    }

    window.location.href = "/";
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 mb-4">
            <Music2 className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold text-white">Rejoindre Jarvis</h1>
          <p className="text-slate-400 mt-2">Créez votre compte chantre</p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white/5 backdrop-blur border border-white/10 rounded-2xl p-8 space-y-5"
        >
          <div>
            <label htmlFor="fullName" className="block text-sm font-medium text-slate-300 mb-1.5">
              Nom complet
            </label>
            <input
              id="fullName"
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-300 mb-1.5">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-300 mb-1.5">
              Mot de passe
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg bg-white/10 border border-white/10 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
            />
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

          {error && (
            <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold transition disabled:opacity-50"
          >
            {loading ? "Création…" : "Créer mon compte"}
          </button>

          <p className="text-center text-sm text-slate-400">
            Déjà inscrit ?{" "}
            <Link href="/login" className="text-amber-400 hover:text-amber-300">
              Se connecter
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
