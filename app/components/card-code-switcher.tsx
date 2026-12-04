import { useCallback, useEffect, useState } from "react";
import { cn } from "./ui";
import { Icon } from "./icons";
import type { CardCodeType } from "./membership-card";

const STORAGE_KEY = "camp-membership-card-code-type";

/** Remembers the chosen card code type between visits on the same device. */
export function useCardCodeType() {
  const [codeType, setCodeType] = useState<CardCodeType>("barcode");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "qr" || saved === "barcode") setCodeType(saved);
    } catch {
      // ignore storage errors (private mode, etc.)
    }
  }, []);

  const update = useCallback((next: CardCodeType) => {
    setCodeType(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  return [codeType, update] as const;
}

/** Segmented control to pick barcode or QR code for the membership card. */
export function CardCodeSwitch({
  value,
  onChange,
  className,
}: {
  value: CardCodeType;
  onChange: (next: CardCodeType) => void;
  className?: string;
}) {
  const options: Array<{ value: CardCodeType; label: string; icon: "barcode" | "qr" }> = [
    { value: "barcode", label: "بارکد", icon: "barcode" },
    { value: "qr", label: "کیوآر کد", icon: "qr" },
  ];

  return (
    <div
      role="group"
      aria-label="نوع کد کارت عضویت"
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-ink-200 bg-ink-50 p-1",
        className,
      )}
    >
      {options.map((option) => {
        const active = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => onChange(option.value)}
            aria-pressed={active}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11px] font-bold transition",
              active
                ? "bg-white text-brand-700 shadow-sm ring-1 ring-ink-200"
                : "text-ink-500 hover:text-ink-800",
            )}
          >
            <Icon name={option.icon} className="h-3.5 w-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
