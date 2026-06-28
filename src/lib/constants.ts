import type { VoiceType, UserRole } from "./types";

export const VOICES: VoiceType[] = ["soprano", "alto", "tenor", "bass"];

export const VOICE_LABELS: Record<VoiceType, string> = {
  soprano: "Soprano",
  alto: "Alto",
  tenor: "Ténor",
  bass: "Basse",
};

export const ROLE_LABELS: Record<UserRole, string> = {
  member: "Chantre",
  leader: "Dirigeant",
  admin: "Administrateur",
};

export function canEdit(role: UserRole): boolean {
  return role === "leader" || role === "admin";
}
