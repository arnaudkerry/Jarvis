import { requireProfile } from "@/lib/auth";
import { NotificationsList } from "@/components/NotificationsList";

export default async function NotificationsPage() {
  const profile = await requireProfile();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Notifications</h1>
      <p className="text-slate-400 mb-8">
        Vous serez averti ici (et par notification navigateur si activée) lorsque
        un dirigeant modifie un programme.
      </p>
      <NotificationsList userId={profile.id} />
    </div>
  );
}
