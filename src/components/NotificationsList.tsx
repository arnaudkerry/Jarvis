"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import type { Notification } from "@/lib/types";
import { Bell, CheckCheck } from "lucide-react";

export function NotificationsList({ userId }: { userId: string }) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadNotifications() {
    const supabase = createClient();
    const { data } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);
    setNotifications((data ?? []) as Notification[]);
    setLoading(false);
  }

  useEffect(() => {
    loadNotifications();

    const supabase = createClient();
    const channel = supabase
      .channel("notifications-list")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setNotifications((prev) => [payload.new as Notification, ...prev]);
          if ("Notification" in window && Notification.permission === "granted") {
            new Notification("Jarvis — Modification", {
              body: (payload.new as Notification).message,
            });
          }
        }
      )
      .subscribe();

    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  async function markAllRead() {
    const supabase = createClient();
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("user_id", userId)
      .eq("read", false);
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }

  async function markRead(id: string) {
    const supabase = createClient();
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  }

  if (loading) {
    return <p className="text-slate-400">Chargement…</p>;
  }

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <div>
      {unread > 0 && (
        <button
          onClick={markAllRead}
          className="inline-flex items-center gap-2 mb-6 text-sm text-amber-400 hover:text-amber-300 transition"
        >
          <CheckCheck className="w-4 h-4" />
          Tout marquer comme lu
        </button>
      )}

      {notifications.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-white/10 rounded-2xl">
          <Bell className="w-10 h-10 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400">Aucune notification pour le moment.</p>
        </div>
      ) : (
        <ul className="space-y-2">
          {notifications.map((n) => (
            <li
              key={n.id}
              className={`p-4 rounded-xl border transition ${
                n.read
                  ? "bg-white/3 border-white/5 opacity-70"
                  : "bg-amber-500/10 border-amber-500/20"
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-white">{n.message}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {new Date(n.created_at).toLocaleString("fr-FR")}
                  </p>
                  {n.program_id && (
                    <Link
                      href={`/programs/${n.program_id}`}
                      onClick={() => !n.read && markRead(n.id)}
                      className="inline-block mt-2 text-xs text-amber-400 hover:text-amber-300"
                    >
                      Voir le programme →
                    </Link>
                  )}
                </div>
                {!n.read && (
                  <button
                    onClick={() => markRead(n.id)}
                    className="text-xs text-slate-400 hover:text-white shrink-0"
                  >
                    Lu
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
