import { requireEditor } from "@/lib/auth";
import { NewProgramForm } from "@/components/NewProgramForm";

export default async function NewProgramPage() {
  const profile = await requireEditor();

  return (
    <div>
      <h1 className="text-2xl font-bold text-white mb-2">Nouveau programme</h1>
      <p className="text-slate-400 mb-8">
        Créez un programme, puis ajoutez les chants avec leurs dirigeants et remplaçants.
      </p>
      <NewProgramForm userId={profile.id} />
    </div>
  );
}
