import { requireProfile } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm, RoleManager } from "@/components/ProfileForm";
import type { Profile } from "@/lib/types";

export default async function ProfilePage() {
  const profile = await requireProfile();
  const isAdmin = profile.role === "admin";

  let members: Profile[] = [];
  if (isAdmin) {
    const supabase = await createClient();
    const { data } = await supabase.from("profiles").select("*").order("full_name");
    members = (data ?? []) as Profile[];
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Mon profil</h1>
      <p className="text-slate-400 mb-8">
        Mettez à jour vos informations et les voix que vous pouvez chanter.
      </p>
      <ProfileForm profile={profile} isAdmin={isAdmin} />
      {isAdmin && <RoleManager members={members} />}
    </div>
  );
}
