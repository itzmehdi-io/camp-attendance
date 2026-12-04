import type { AdminMessage } from "~/shared/types";
import { Icon } from "./icons";

/** Compact announcement strip used at the top of the home and member pages. */
export function MessageBanners({ messages }: { messages: AdminMessage[] }) {
  if (messages.length === 0) return null;
  return (
    <div className="mb-4 space-y-2">
      {messages.map((message) => {
        const tone =
          message.label === "urgent"
            ? "border-rose-200 bg-rose-50 text-rose-900"
            : message.label === "important"
              ? "border-amber-200 bg-amber-50 text-amber-900"
              : "border-emerald-200 bg-emerald-50 text-emerald-900";
        return (
        <div
          key={message.id}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-6 ${tone}`}
        >
          <Icon name="spark" className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
          <p className="min-w-0 flex-1 whitespace-pre-wrap font-semibold">
            {message.body}
          </p>
        </div>
        );
      })}
    </div>
  );
}
