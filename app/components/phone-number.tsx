import { formatPhone } from "~/lib/format";

/**
 * Displays a phone number with Persian digits in an isolated LTR run so the
 * digit groups keep their order inside RTL text.
 */
export function PhoneNumber({
  value,
  className = "",
}: {
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <span dir="ltr" className={`inline-block tabular ${className}`.trimEnd()}>
      {formatPhone(value)}
    </span>
  );
}
