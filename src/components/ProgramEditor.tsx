"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { createClient } from "@/lib/supabase/client";
import { VOICES } from "@/lib/constants";
import { VoiceBadge } from "@/components/VoiceBadge";
import type { Profile, Program, ProgramItem, ProgramItemBackup, VoiceType } from "@/lib/types";
import { GripVertical, Plus, Trash2, User, Users } from "lucide-react";

interface Props {
  program: Program;
  initialItems: ProgramItem[];
  members: Profile[];
  editable: boolean;
}

interface ItemCardProps {
  item: ProgramItem;
  index: number;
  editable: boolean;
  saving: boolean;
  leaders: Profile[];
  membersForVoice: (voice: VoiceType) => Profile[];
  getBackup: (item: ProgramItem, voice: VoiceType) => ProgramItemBackup | undefined;
  onTitleChange: (id: string, title: string) => void;
  onTitleBlur: (id: string, title: string) => void;
  onLeaderChange: (id: string, leaderId: string | null) => void;
  onBackupChange: (itemId: string, voice: VoiceType, profileId: string | null) => void;
  onDelete: (id: string) => void;
  dragHandle?: React.ReactNode;
}

function ProgramItemCard({
  item,
  index,
  editable,
  saving,
  leaders,
  membersForVoice,
  getBackup,
  onTitleChange,
  onTitleBlur,
  onLeaderChange,
  onBackupChange,
  onDelete,
  dragHandle,
}: ItemCardProps) {
  return (
    <article className="rounded-xl bg-white/5 border border-white/10 overflow-hidden">
      <div className="flex items-start gap-3 p-4 border-b border-white/10">
        {dragHandle}

        <span className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/10 text-slate-400 text-sm font-mono shrink-0 mt-0.5">
          {index + 1}
        </span>

        <div className="flex-1 min-w-0 space-y-3">
          {editable ? (
            <input
              value={item.title}
              onChange={(e) => onTitleChange(item.id, e.target.value)}
              onBlur={(e) => onTitleBlur(item.id, e.target.value)}
              className="w-full text-lg font-semibold bg-transparent border-b border-transparent hover:border-white/20 focus:border-amber-500/50 focus:outline-none text-white pb-1"
            />
          ) : (
            <h3 className="text-lg font-semibold text-white">{item.title}</h3>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <User className="w-4 h-4 text-slate-500" />
            <span className="text-sm text-slate-400">Dirigeant :</span>
            {editable ? (
              <select
                value={item.leader_id ?? ""}
                onChange={(e) => onLeaderChange(item.id, e.target.value || null)}
                className="text-sm px-2 py-1 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50"
              >
                <option value="">— Non assigné —</option>
                {leaders.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.full_name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-sm text-amber-200">
                {item.leader?.full_name ?? "Non assigné"}
              </span>
            )}
          </div>
        </div>

        {editable && (
          <button
            onClick={() => onDelete(item.id)}
            disabled={saving}
            className="p-2 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition shrink-0"
            aria-label="Supprimer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-4 bg-black/20">
        <div className="flex items-center gap-2 mb-3">
          <Users className="w-4 h-4 text-slate-500" />
          <span className="text-sm font-medium text-slate-300">Remplaçants par voix</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {VOICES.map((voice) => {
            const backup = getBackup(item, voice);
            const candidates = membersForVoice(voice);

            return (
              <div
                key={voice}
                className="flex items-center gap-2 p-2.5 rounded-lg bg-white/5 border border-white/5"
              >
                <VoiceBadge voice={voice} />
                {editable ? (
                  <select
                    value={backup?.profile_id ?? ""}
                    onChange={(e) => onBackupChange(item.id, voice, e.target.value || null)}
                    disabled={saving}
                    className="flex-1 min-w-0 text-sm px-2 py-1 rounded-md bg-white/10 border border-white/10 text-white focus:outline-none focus:ring-1 focus:ring-amber-500/50"
                  >
                    <option value="">— Aucun —</option>
                    {candidates.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <span className="text-sm text-slate-300 truncate">
                    {backup?.profile?.full_name ?? "—"}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {editable && (
          <p className="text-xs text-slate-500 mt-2">
            Seuls les chantres ayant déclaré la voix correspondante apparaissent dans la liste.
          </p>
        )}
      </div>
    </article>
  );
}

function SortableProgramItem(props: ItemCardProps & { id: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: props.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  const dragHandle = (
    <button
      type="button"
      className="p-2 -ml-1 rounded-lg text-slate-500 hover:text-slate-300 hover:bg-white/10 cursor-grab active:cursor-grabbing touch-none shrink-0 mt-0.5"
      aria-label="Glisser pour réordonner"
      {...attributes}
      {...listeners}
    >
      <GripVertical className="w-4 h-4" />
    </button>
  );

  return (
    <div ref={setNodeRef} style={style}>
      <ProgramItemCard {...props} dragHandle={dragHandle} />
    </div>
  );
}

export function ProgramEditor({ program, initialItems, members, editable }: Props) {
  const [items, setItems] = useState(initialItems);
  const [saving, setSaving] = useState(false);

  const leaders = members.filter((m) => m.role === "leader" || m.role === "admin");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const refreshItems = useCallback(async () => {
    const supabase = createClient();
    const { data } = await supabase
      .from("program_items")
      .select(`
        *,
        leader:profiles!program_items_leader_id_fkey(*),
        backups:program_item_backups(
          *,
          profile:profiles(*)
        )
      `)
      .eq("program_id", program.id)
      .order("position");

    if (data) setItems(data as ProgramItem[]);
  }, [program.id]);

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel(`program-${program.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "program_items" },
        () => refreshItems()
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "program_item_backups" },
        () => refreshItems()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [program.id, refreshItems]);

  async function persistOrder(reordered: ProgramItem[]) {
    setSaving(true);
    const supabase = createClient();
    await Promise.all(
      reordered.map((item, index) =>
        supabase.from("program_items").update({ position: index }).eq("id", item.id)
      )
    );
    setSaving(false);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    setItems((prev) => {
      const oldIndex = prev.findIndex((i) => i.id === active.id);
      const newIndex = prev.findIndex((i) => i.id === over.id);
      const reordered = arrayMove(prev, oldIndex, newIndex);
      persistOrder(reordered);
      return reordered;
    });
  }

  async function addItem() {
    if (!editable) return;
    setSaving(true);
    const supabase = createClient();
    const position = items.length;
    await supabase.from("program_items").insert({
      program_id: program.id,
      title: "Nouveau chant",
      position,
    });
    await refreshItems();
    setSaving(false);
  }

  async function updateItem(id: string, updates: Partial<ProgramItem>) {
    if (!editable) return;
    setSaving(true);
    const supabase = createClient();
    await supabase.from("program_items").update(updates).eq("id", id);
    await refreshItems();
    setSaving(false);
  }

  async function deleteItem(id: string) {
    if (!editable || !confirm("Supprimer ce chant ?")) return;
    setSaving(true);
    const supabase = createClient();
    await supabase.from("program_items").delete().eq("id", id);
    await refreshItems();
    setSaving(false);
  }

  async function setBackup(itemId: string, voice: VoiceType, profileId: string | null) {
    if (!editable) return;
    setSaving(true);
    const supabase = createClient();

    if (!profileId) {
      await supabase
        .from("program_item_backups")
        .delete()
        .eq("program_item_id", itemId)
        .eq("voice", voice);
    } else {
      await supabase.from("program_item_backups").upsert(
        { program_item_id: itemId, profile_id: profileId, voice },
        { onConflict: "program_item_id,voice" }
      );
    }

    await refreshItems();
    setSaving(false);
  }

  function membersForVoice(voice: VoiceType) {
    return members.filter((m) => m.voices.includes(voice));
  }

  function getBackup(item: ProgramItem, voice: VoiceType): ProgramItemBackup | undefined {
    return item.backups?.find((b) => b.voice === voice);
  }

  const cardProps = {
    editable,
    saving,
    leaders,
    membersForVoice,
    getBackup,
    onTitleChange: (id: string, title: string) =>
      setItems((prev) => prev.map((i) => (i.id === id ? { ...i, title } : i))),
    onTitleBlur: (id: string, title: string) => updateItem(id, { title }),
    onLeaderChange: (id: string, leaderId: string | null) =>
      updateItem(id, { leader_id: leaderId }),
    onBackupChange: setBackup,
    onDelete: deleteItem,
  };

  const itemIds = items.map((i) => i.id);

  return (
    <div className="space-y-4">
      {editable && items.length > 1 && (
        <p className="text-xs text-slate-500">
          Glissez un chant par la poignée <GripVertical className="w-3 h-3 inline -mt-0.5" /> pour
          changer l&apos;ordre.
        </p>
      )}

      {items.length === 0 && (
        <p className="text-slate-400 text-sm py-4">Aucun chant dans ce programme.</p>
      )}

      {editable ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
            <div className="space-y-4">
              {items.map((item, index) => (
                <SortableProgramItem
                  key={item.id}
                  id={item.id}
                  item={item}
                  index={index}
                  {...cardProps}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        items.map((item, index) => (
          <ProgramItemCard key={item.id} item={item} index={index} {...cardProps} />
        ))
      )}

      {editable && (
        <button
          onClick={addItem}
          disabled={saving}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-dashed border-white/20 text-slate-400 hover:text-amber-300 hover:border-amber-500/30 hover:bg-amber-500/5 transition"
        >
          <Plus className="w-4 h-4" />
          Ajouter un chant
        </button>
      )}

      {saving && <p className="text-xs text-slate-500 text-center">Enregistrement…</p>}
    </div>
  );
}
