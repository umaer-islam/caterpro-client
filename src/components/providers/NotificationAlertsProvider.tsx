"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

const SOUND_KEY = "caterpro_notif_sound";
const POLL_INTERVAL_MS = 15_000;

interface NotificationAlertsValue {
  unreadCount: number;
  setUnreadCount: (next: number) => void;
  decrementUnread: (by?: number) => void;
  refreshNow: () => Promise<void>;
  soundEnabled: boolean;
  toggleSound: () => void;
  browserPermission: NotificationPermission | "unsupported";
  requestBrowserPermission: () => Promise<void>;
  triggerTestAlert: () => void;
}

const NotificationAlertsContext = createContext<NotificationAlertsValue | null>(
  null
);

const noopSubscribe = () => () => {};

function readInitialSoundPref(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

/**
 * Generates a warm, subtle two-note notification chime using Web Audio API.
 * Requires zero external MP3 assets and fails silently if autoplay is blocked.
 */
function playChimeSound(audioCtxRef: { current: AudioContext | null }) {
  try {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return;

    if (!audioCtxRef.current || audioCtxRef.current.state === "closed") {
      audioCtxRef.current = new Ctx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;
    const notes = [
      { freq: 880, start: 0, duration: 0.22, gain: 0.085 }, // A5
      { freq: 1318.5, start: 0.11, duration: 0.34, gain: 0.07 }, // E6
    ];

    for (const note of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(note.freq, now + note.start);

      gain.gain.setValueAtTime(0.0001, now + note.start);
      gain.gain.exponentialRampToValueAtTime(note.gain, now + note.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        now + note.start + note.duration
      );

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + note.start);
      osc.stop(now + note.start + note.duration + 0.02);
    }
  } catch {
    // Ignore audio errors gracefully
  }
}

/**
 * Draws a crisp unread badge dot/count directly over /icon.png on a 64x64 canvas
 * and applies it to <link rel="icon">.
 */
function updateFaviconBadge(count: number, baseIconRef: { current: string | null }) {
  if (typeof document === "undefined") return;

  const ensureLink = (): HTMLLinkElement => {
    let link = document.querySelector<HTMLLinkElement>(
      'link[rel="icon"][data-cp-badge="true"]'
    );
    if (!link) {
      // Save original icon href once
      const existing = document.querySelector<HTMLLinkElement>('link[rel*="icon"]');
      if (existing && !baseIconRef.current) {
        baseIconRef.current = existing.href;
      }
      link = document.createElement("link");
      link.rel = "icon";
      link.type = "image/png";
      link.setAttribute("data-cp-badge", "true");
      document.head.appendChild(link);
    }
    return link;
  };

  if (count <= 0) {
    const custom = document.querySelector<HTMLLinkElement>(
      'link[rel="icon"][data-cp-badge="true"]'
    );
    if (custom) {
      if (baseIconRef.current) {
        custom.href = baseIconRef.current;
      } else {
        custom.remove();
      }
    }
    return;
  }

  const iconSrc = baseIconRef.current || "/icon.png";
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const size = 64;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.drawImage(img, 0, 0, size, size);

      const label = count > 9 ? "9+" : String(count);
      const radius = label.length > 1 ? 18 : 16;
      const cx = size - radius;
      const cy = radius;

      // Crisp white ring so the dot pops on dark & light browser tabs
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2);
      ctx.fillStyle = "#ffffff";
      ctx.fill();

      // Vibrant red alert badge
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fillStyle = "#dc2626";
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = `bold ${label.length > 1 ? 18 : 22}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy + 1);

      const link = ensureLink();
      link.href = canvas.toDataURL("image/png");
    } catch {
      // Canvas tainted or unavailable — ignore gracefully
    }
  };
  img.src = iconSrc;
}

export function NotificationAlertsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id ?? null;

  const isMounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  const [unreadCount, setUnreadCountState] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(readInitialSoundPref);
  const [permissionOverride, setPermissionOverride] = useState<
    NotificationPermission | null
  >(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const baseIconRef = useRef<string | null>(null);
  const baseTitleRef = useRef<string | null>(null);
  const seenIdsRef = useRef<Set<string>>(new Set());
  const initializedForUserRef = useRef<string | null>(null);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const browserPermission: NotificationPermission | "unsupported" = !isMounted
    ? "default"
    : typeof window === "undefined" || !("Notification" in window)
      ? "unsupported"
      : permissionOverride ?? window.Notification.permission;

  // Unlock Web Audio on first user interaction so later background chimes play cleanly
  useEffect(() => {
    const unlock = () => {
      try {
        const Ctx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!Ctx) return;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new Ctx();
        }
        if (audioCtxRef.current.state === "suspended") {
          void audioCtxRef.current.resume().catch(() => {});
        }
      } catch {
        // Ignore
      }
    };
    window.addEventListener("pointerdown", unlock, { once: true, passive: true });
    window.addEventListener("keydown", unlock, { once: true, passive: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, []);

  // Update dynamic favicon badge + browser tab title count
  useEffect(() => {
    if (!isMounted) return;
    const effective = userId ? unreadCount : 0;

    updateFaviconBadge(effective, baseIconRef);

    const stripped = document.title.replace(/^\(\d+\+?\)\s+/, "");
    if (!baseTitleRef.current || baseTitleRef.current !== stripped) {
      baseTitleRef.current = stripped;
    }

    if (effective > 0) {
      const prefix = effective > 9 ? "(9+)" : `(${effective})`;
      document.title = `${prefix} ${baseTitleRef.current}`;
    } else if (baseTitleRef.current) {
      document.title = baseTitleRef.current;
    }
  }, [isMounted, unreadCount, userId]);

  const showAlert = useCallback(
    (item: { title: string; message: string; link?: string }) => {
      if (soundEnabledRef.current) {
        playChimeSound(audioCtxRef);
      }

      toast.info(item.title, {
        description: item.message,
        duration: 6000,
        action: item.link
          ? {
              label: "View",
              onClick: () => router.push(item.link!),
            }
          : undefined,
      });

      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        window.Notification.permission === "granted" &&
        document.hidden
      ) {
        try {
          const nativeNotif = new window.Notification(item.title, {
            body: item.message,
            icon: "/icon.png",
            badge: "/icon.png",
          });
          nativeNotif.onclick = () => {
            window.focus();
            if (item.link) router.push(item.link);
            nativeNotif.close();
          };
        } catch {
          // Ignore browser notification errors
        }
      }
    },
    [router]
  );

  const pollNotifications = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await api.notifications.list({ limit: 5, unreadOnly: true });
      setUnreadCountState(res.unreadCount);

      // On first poll for this signed-in user, seed seenIds without firing old popups
      if (initializedForUserRef.current !== userId) {
        initializedForUserRef.current = userId;
        seenIdsRef.current = new Set(res.items.map((n) => n._id));
        return;
      }

      const fresh = res.items.filter((n) => !seenIdsRef.current.has(n._id));
      for (const n of res.items) {
        seenIdsRef.current.add(n._id);
      }

      if (fresh.length > 0) {
        // Show the newest up to 2 notifications cleanly so bursts stay calm
        fresh
          .slice(0, 2)
          .reverse()
          .forEach((n) =>
            showAlert({ title: n.title, message: n.message, link: n.link })
          );
      }
    } catch {
      // Silently ignore transient network / auth hiccups during background polling
    }
  }, [showAlert, userId]);

  // Poll every 15s while authenticated and tab is visible
  useEffect(() => {
    if (!userId) {
      initializedForUserRef.current = null;
      seenIdsRef.current.clear();
      return;
    }

    const kickoff = setTimeout(() => {
      void pollNotifications();
    }, 300);

    const interval = setInterval(() => {
      if (!document.hidden) {
        void pollNotifications();
      }
    }, POLL_INTERVAL_MS);

    const onVisibility = () => {
      if (!document.hidden) {
        void pollNotifications();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimeout(kickoff);
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pollNotifications, userId]);

  const setUnreadCount = useCallback((next: number) => {
    setUnreadCountState(Math.max(0, next));
  }, []);

  const decrementUnread = useCallback((by = 1) => {
    setUnreadCountState((prev) => Math.max(0, prev - by));
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
      } catch {
        // Ignore storage error
      }
      if (next) playChimeSound(audioCtxRef);
      return next;
    });
  }, []);

  const requestBrowserPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    try {
      const result = await window.Notification.requestPermission();
      setPermissionOverride(result);
      if (result === "granted") {
        toast.success("Desktop notification alerts enabled!");
      }
    } catch {
      // Ignore permission request failure
    }
  }, []);

  const triggerTestAlert = useCallback(() => {
    showAlert({
      title: "CaterPro Live Alert",
      message: "Sound, popup toast, and browser alerts are working.",
      link: "/dashboard/notifications",
    });
  }, [showAlert]);

  return (
    <NotificationAlertsContext.Provider
      value={{
        unreadCount: userId ? unreadCount : 0,
        setUnreadCount,
        decrementUnread,
        refreshNow: pollNotifications,
        soundEnabled,
        toggleSound,
        browserPermission,
        requestBrowserPermission,
        triggerTestAlert,
      }}
    >
      {children}
    </NotificationAlertsContext.Provider>
  );
}

export function useNotificationAlerts() {
  const ctx = useContext(NotificationAlertsContext);
  if (!ctx) {
    throw new Error(
      "useNotificationAlerts must be used within NotificationAlertsProvider"
    );
  }
  return ctx;
}
