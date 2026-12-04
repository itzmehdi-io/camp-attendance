import { useState, type InputHTMLAttributes } from "react";
import { formatMoneyInput } from "~/lib/format";
import { Input } from "./ui";

/**
 * Text input for Toman amounts. It groups digits with commas while typing
 * (`2000000` → `2,000,000`) and keeps the value in the input's `name` field so
 * regular form submissions work; the server schema strips the separators.
 */
export function MoneyInput({
  value,
  onValueChange,
  defaultValue,
  className,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "defaultValue" | "onChange" | "type"> & {
  value?: string;
  defaultValue?: string | number;
  onValueChange?: (value: string) => void;
}) {
  const [internal, setInternal] = useState(() =>
    formatMoneyInput(String(defaultValue ?? "")),
  );
  const current =
    value !== undefined ? formatMoneyInput(String(value)) : internal;

  return (
    <Input
      {...props}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      dir="ltr"
      className={className ?? "text-left tabular"}
      value={current}
      onChange={(event) => {
        const formatted = formatMoneyInput(event.target.value);
        if (value === undefined) setInternal(formatted);
        onValueChange?.(formatted);
      }}
    />
  );
}
