import { usePage } from "@inertiajs/react";
import { useEffect, useMemo, useRef, useState } from "react";

type FlashProps = {
  success?: string | null;
  error?: string | null;
  status?: string | null;
};

type InertiaNotificationProps = {
  flash?: FlashProps;
};

type NotificationKind = "success" | "error" | "info";

type NotificationItem = {
  id: number;
  kind: NotificationKind;
  message: string;
};

const AUTO_DISMISS_MS = 5000;

export default function AppNotifications() {
  const { props } = usePage<InertiaNotificationProps>();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const lastSeenRef = useRef<Set<string>>(new Set());

  const incoming = useMemo(
    () => [
      { kind: "success" as const, message: props.flash?.success },
      { kind: "error" as const, message: props.flash?.error },
      { kind: "info" as const, message: props.flash?.status },
    ],
    [props.flash?.error, props.flash?.status, props.flash?.success],
  );

  useEffect(() => {
    for (const item of incoming) {
      const message = item.message?.trim();

      if (!message) {
        continue;
      }

      const signature = `${item.kind}:${message}`;

      if (lastSeenRef.current.has(signature)) {
        continue;
      }

      lastSeenRef.current.add(signature);

      const id = Date.now() + Math.floor(Math.random() * 1000);
      setNotifications((current) => [...current, { id, kind: item.kind, message }]);

      window.setTimeout(() => {
        setNotifications((current) => current.filter((entry) => entry.id !== id));
      }, AUTO_DISMISS_MS);
    }
  }, [incoming]);

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="app-notifications" role="status" aria-live="polite" aria-atomic="true">
      {notifications.map((notification) => (
        <div key={notification.id} className={`app-notification app-notification-${notification.kind}`}>
          <p>{notification.message}</p>
          <button
            type="button"
            className="app-notification-close"
            onClick={() => setNotifications((current) => current.filter((entry) => entry.id !== notification.id))}
            aria-label="Dismiss notification"
          >
            x
          </button>
        </div>
      ))}
    </div>
  );
}
