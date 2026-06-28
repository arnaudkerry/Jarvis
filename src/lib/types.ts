export type UserRole = "member" | "leader" | "admin";
export type VoiceType = "soprano" | "alto" | "tenor" | "bass";

export interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  voices: VoiceType[];
  created_at: string;
  updated_at: string;
}

export interface Program {
  id: string;
  title: string;
  event_date: string | null;
  description: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProgramItem {
  id: string;
  program_id: string;
  title: string;
  position: number;
  leader_id: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  leader?: Profile | null;
  backups?: ProgramItemBackup[];
}

export interface ProgramItemBackup {
  id: string;
  program_item_id: string;
  profile_id: string;
  voice: VoiceType;
  created_at: string;
  profile?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  program_id: string | null;
  message: string;
  read: boolean;
  created_at: string;
}

export interface ProgramWithItems extends Program {
  items: ProgramItem[];
}
