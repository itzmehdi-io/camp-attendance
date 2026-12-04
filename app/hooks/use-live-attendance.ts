import { useEffect, useRef, useState } from "react";
import { compareSortKeys } from "~/shared/persian";
import type { LiveServerMessage, PublicAttendanceRow } from "~/shared/types";

type Status = "connecting" | "live" | "offline";

function sortRows(rows: PublicAttendanceRow[]): PublicAttendanceRow[] {
  return [...rows].sort((a, b) => {
    const byName = compareSortKeys(a.sortKey, b.sortKey);
    return byName !== 0 ? byName : a.seatNo - b.seatNo;
  });
}

export function useLiveAttendance(initial: {
  date: string;
  timeZone: string;
  rows: PublicAttendanceRow[];
}) {
  const [rows, setRows] = useState<PublicAttendanceRow[]>(() =>
    sortRows(initial.rows),
  );
  const [date, setDate] = useState(initial.date);
  const [timeZone, setTimeZone] = useState(initial.timeZone);
  const [status, setStatus] = useState<Status>("connecting");
  // نسخه‌ی همیشه به‌روز تاریخ، چون هندلر سوکت فقط یک بار ساخته می‌شود.
  const dateRef = useRef(initial.date);

  useEffect(() => {
    if (typeof window === "undefined" || !("WebSocket" in window)) return;

    let socket: WebSocket | null = null;
    let closed = false;
    let retry = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | undefined;
    let pingTimer: ReturnType<typeof setInterval> | undefined;

    const connect = () => {
      if (closed) return;
      setStatus((current) => (current === "live" ? current : "connecting"));
      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      socket = new WebSocket(
        `${protocol}://${window.location.host}/api/public/live`,
      );

      socket.onopen = () => {
        retry = 0;
        setStatus("live");
        pingTimer = setInterval(() => {
          if (socket?.readyState === WebSocket.OPEN) {
            socket.send(JSON.stringify({ type: "ping" }));
          }
        }, 30_000);
      };

      socket.onmessage = (event) => {
        let message: LiveServerMessage;
        try {
          message = JSON.parse(String(event.data)) as LiveServerMessage;
        } catch {
          return;
        }
        switch (message.type) {
          case "snapshot":
            setRows(sortRows(message.rows));
            dateRef.current = message.date;
            setDate(message.date);
            setTimeZone(message.timeZone);
            break;
          case "upsert":
            if (message.date !== dateRef.current) break;
            setRows((current) => {
              const next = current.filter(
                (row) => row.ref !== message.row.ref,
              );
              next.push(message.row);
              return sortRows(next);
            });
            break;
          case "remove":
            if (message.date !== dateRef.current) break;
            setRows((current) =>
              current.filter((row) => row.ref !== message.ref),
            );
            break;
          case "reset":
            setRows([]);
            dateRef.current = message.date;
            setDate(message.date);
            setTimeZone(message.timeZone);
            break;
          default:
            break;
        }
      };

      socket.onerror = () => {
        socket?.close();
      };

      socket.onclose = () => {
        if (pingTimer) clearInterval(pingTimer);
        pingTimer = undefined;
        if (closed) return;
        setStatus("offline");
        const delay = Math.min(15_000, 800 * 2 ** retry);
        retry += 1;
        reconnectTimer = setTimeout(connect, delay);
      };
    };

    connect();

    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (!socket || socket.readyState > WebSocket.OPEN) {
        if (reconnectTimer) clearTimeout(reconnectTimer);
        retry = 0;
        connect();
      } else if (socket.readyState === WebSocket.OPEN) {
        socket.send(JSON.stringify({ type: "resync" }));
      }
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      closed = true;
      document.removeEventListener("visibilitychange", onVisible);
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (pingTimer) clearInterval(pingTimer);
      socket?.close();
    };
    // The socket must live for the whole page session; date is handled in handler logic.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { rows, date, timeZone, status };
}
