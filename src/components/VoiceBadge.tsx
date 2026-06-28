import type { VoiceType } from "@/lib/types";
import { VOICE_LABELS } from "@/lib/constants";

const VOICE_COLORS: Record<VoiceType, string> = {
  soprano: "bg-pink-500/20 text-pink-300 border-pink-500/30",
  alto: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  tenor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  bass: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
};

export function VoiceBadge({ voice }: { voice: VoiceType }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${VOICE_COLORS[voice]}`}
    >
      {VOICE_LABELS[voice]}
    </span>
  );
}
