import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { Link, type LinkProps } from "react-router";
import { Icon, type IconName } from "./icons";

export function cn(
  ...classes: Array<string | false | null | undefined>
): string {
  return classes.filter(Boolean).join(" ");
}

type Variant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "success"
  | "dark";

type Size = "xs" | "sm" | "md" | "lg";

const variantClasses: Record<Variant, string> = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800",
  secondary:
    "bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-200 hover:bg-brand-100",
  outline:
    "border border-ink-300 bg-white text-ink-700 hover:border-brand-400 hover:bg-brand-50 hover:text-brand-700",
  ghost: "text-ink-600 hover:bg-ink-100 hover:text-ink-900",
  danger: "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800",
  success:
    "bg-emerald-600 text-white hover:bg-emerald-700 active:bg-emerald-800",
  dark: "bg-brand-800 text-white hover:bg-brand-900",
};

const sizeClasses: Record<Size, string> = {
  xs: "h-8 gap-1 rounded-lg px-2.5 text-xs",
  sm: "h-9 gap-1.5 rounded-lg px-3 text-xs",
  md: "h-11 gap-2 rounded-lg px-4 text-sm",
  lg: "h-12 gap-2 rounded-xl px-6 text-base",
};

export function buttonClass(options?: {
  variant?: Variant;
  size?: Size;
  className?: string;
}): string {
  return cn(
    "inline-flex select-none items-center justify-center font-semibold transition-colors duration-150 focus-visible:ring-4 focus-visible:ring-brand-500/20 disabled:pointer-events-none disabled:opacity-50",
    variantClasses[options?.variant ?? "primary"],
    sizeClasses[options?.size ?? "md"],
    options?.className,
  );
}

export const Button = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: Variant;
    size?: Size;
    loading?: boolean;
    icon?: IconName;
  }
>(function Button(
  { variant = "primary", size = "md", className, loading, icon, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={buttonClass({ variant, size, className })}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? <Spinner className="h-4 w-4" /> : icon ? <Icon name={icon} className="h-4 w-4" /> : null}
      {children}
    </button>
  );
});

export function LinkButton({
  variant = "primary",
  size = "md",
  className,
  icon,
  children,
  ...props
}: LinkProps & {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
}) {
  return (
    <Link className={buttonClass({ variant, size, className })} {...props}>
      {icon ? <Icon name={icon} className="h-4 w-4" /> : null}
      {children}
    </Link>
  );
}

export function Card({
  className,
  children,
  ...rest
}: {
  className?: string;
  children: ReactNode;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-ink-200 bg-white shadow-sm shadow-ink-900/[0.04]",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: IconName;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ink-100 px-4 py-4 sm:px-5">
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-lg bg-brand-50 text-brand-700 ring-1 ring-inset ring-brand-100">
            <Icon name={icon} className="h-4.5 w-4.5" />
          </span>
        ) : null}
        <div>
          <h2 className="text-sm font-bold text-ink-900 sm:text-base">{title}</h2>
          {description ? (
            <p className="mt-1 text-xs leading-5 text-ink-500">{description}</p>
          ) : null}
        </div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label
        htmlFor={htmlFor}
        className="flex items-center gap-1 text-xs font-semibold text-ink-700"
      >
        {label}
        {required ? <span className="text-rose-500">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-[11px] font-medium text-rose-600">{error}</p>
      ) : hint ? (
        <p className="text-[11px] text-ink-400">{hint}</p>
      ) : null}
    </div>
  );
}

const controlClass =
  "w-full rounded-xl border border-ink-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-ink-100 disabled:text-ink-500";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function Input({ className, invalid, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(controlClass, invalid && "border-rose-400 focus:border-rose-500 focus:ring-rose-500/10", className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }
>(function Select({ className, invalid, children, ...props }, ref) {
  return (
    <select
      ref={ref}
      className={cn(controlClass, "appearance-none bg-[length:16px] bg-[left_0.9rem_center] bg-no-repeat pl-9", invalid && "border-rose-400", className)}
      style={{
        backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E\")",
      }}
      aria-invalid={invalid || undefined}
      {...props}
    >
      {children}
    </select>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(function Textarea({ className, invalid, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(controlClass, "min-h-24 resize-y", invalid && "border-rose-400", className)}
      aria-invalid={invalid || undefined}
      {...props}
    />
  );
});

type Tone = "brand" | "green" | "amber" | "red" | "slate" | "sky";

const badgeTones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  red: "bg-rose-50 text-rose-700 ring-rose-200",
  slate: "bg-ink-100 text-ink-600 ring-ink-200",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function Badge({
  tone = "slate",
  children,
  className,
  dot,
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
  dot?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset",
        badgeTones[tone],
        className,
      )}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}

export function Alert({
  tone = "info",
  title,
  children,
  className,
  dismissible = false,
  storageKey,
}: {
  tone?: "info" | "success" | "warning" | "error";
  title?: string;
  children?: ReactNode;
  className?: string;
  dismissible?: boolean;
  storageKey?: string;
}) {
  const map = {
    info: "border-sky-200 bg-sky-50 text-sky-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    error: "border-rose-200 bg-rose-50 text-rose-800",
  } as const;
  const icons: Record<keyof typeof map, IconName> = {
    info: "info",
    success: "check-circle",
    warning: "warning",
    error: "warning",
  };
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (!storageKey) return;
    try {
      if (window.sessionStorage.getItem(`alert-dismissed:${storageKey}`) === "1") {
        setHidden(true);
      }
    } catch {
      // storage can be unavailable in private mode
    }
  }, [storageKey]);

  if (hidden) return null;

  // Errors and confirmations are always shown as a popup in the lower-left
  // corner. Informational and warning notices stay inline where they belong.
  if (tone === "error" || tone === "success") {
    return (
      <Toast
        key={typeof children === "string" ? children : title}
        tone={tone}
        title={title}
        className={className}
        autoHideMs={tone === "error" ? 8000 : 4500}
      >
        {children}
      </Toast>
    );
  }

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-6",
        map[tone],
        className,
      )}
      role="status"
    >
      <Icon name={icons[tone]} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-bold">{title}</p> : null}
        {children}
      </div>
      {dismissible ? (
        <button
          type="button"
          onClick={() => {
            if (storageKey) {
              try {
                window.sessionStorage.setItem(
                  `alert-dismissed:${storageKey}`,
                  "1",
                );
              } catch {
                // ignore storage failures
              }
            }
            setHidden(true);
          }}
          className="shrink-0 rounded-lg px-2 py-0.5 text-[11px] font-bold text-current/70 transition hover:bg-white/60 hover:text-current"
          aria-label="بستن پیام"
        >
          بستن
        </button>
      ) : null}
    </div>
  );
}

type ToastPosition = "bottom-left" | "bottom-right";

const toastHosts = new Map<ToastPosition, HTMLElement>();
let toastSeq = 0;

/**
 * One fixed host per corner so simultaneous toasts stack in a single column
 * instead of overlapping. The host is anchored to the bottom and grows upward;
 * each toast keeps a monotonic `order` so the newest one sits at the bottom.
 */
function getToastHost(position: ToastPosition): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const existing = toastHosts.get(position);
  if (existing?.isConnected) return existing;
  const host = document.createElement("div");
  host.className = cn(
    "no-print pointer-events-none fixed bottom-4 z-[70] flex w-[min(22rem,calc(100vw-2rem))] flex-col gap-2",
    position === "bottom-left" ? "left-4" : "right-4",
  );
  document.body.appendChild(host);
  toastHosts.set(position, host);
  return host;
}

export function Toast({
  tone = "success",
  title,
  children,
  className,
  autoHideMs = 4500,
  position = "bottom-left",
}: {
  tone?: "success" | "error" | "info" | "warning";
  title?: string;
  children?: ReactNode;
  className?: string;
  autoHideMs?: number;
  position?: ToastPosition;
}) {
  const map = {
    success: "border-emerald-200 bg-emerald-50 text-emerald-800",
    info: "border-sky-200 bg-sky-50 text-sky-800",
    warning: "border-amber-200 bg-amber-50 text-amber-800",
    error: "border-rose-200 bg-rose-50 text-rose-800",
  } as const;
  const icons: Record<keyof typeof map, IconName> = {
    info: "info",
    success: "check-circle",
    warning: "warning",
    error: "warning",
  };
  const [hidden, setHidden] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const orderRef = useRef(0);
  if (orderRef.current === 0) orderRef.current = ++toastSeq;

  useEffect(() => {
    setHost(getToastHost(position));
  }, [position]);

  useEffect(() => {
    setHidden(false);
    if (!autoHideMs) return;
    const timer = window.setTimeout(() => setHidden(true), autoHideMs);
    return () => window.clearTimeout(timer);
  }, [autoHideMs]);

  if (hidden) return null;

  const node = (
    <div
      className={cn(
        "toast-in pointer-events-auto flex w-full items-start gap-2.5 rounded-xl border px-3.5 py-3 text-xs leading-6 shadow-lg shadow-ink-900/10",
        map[tone],
        className,
      )}
      style={{ order: orderRef.current }}
      role="status"
      aria-live="polite"
    >
      <Icon name={icons[tone]} className="mt-0.5 h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        {title ? <p className="font-bold">{title}</p> : null}
        {children}
      </div>
      <button
        type="button"
        onClick={() => setHidden(true)}
        className="shrink-0 rounded-lg p-1 text-current/60 transition hover:bg-white/60 hover:text-current"
        aria-label="بستن پیام"
      >
        <Icon name="x" className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  // Render in a portal so toasts sit in the viewport corner regardless of any
  // transformed/overflow-hidden ancestor (modals, cards, scroll areas). The
  // shared host stacks them when several are visible at once.
  return host ? createPortal(node, host) : null;
}

export function Stat({
  label,
  value,
  hint,
  tone = "brand",
  icon,
  valueTitle,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: Tone;
  icon?: IconName;
  valueTitle?: string;
}) {
  const iconTones: Record<Tone, string> = {
    brand: "bg-brand-50 text-brand-700 ring-brand-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    red: "bg-rose-50 text-rose-700 ring-rose-100",
    slate: "bg-ink-100 text-ink-600 ring-ink-200",
    sky: "bg-sky-50 text-sky-700 ring-sky-100",
  };
  return (
    <div className="relative rounded-2xl border border-ink-200 bg-white p-4 shadow-sm shadow-ink-900/[0.03]">
      <div className="flex items-center gap-3">
        {icon ? (
          <span
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ring-1 ring-inset sm:h-10 sm:w-10",
              iconTones[tone],
            )}
          >
            <Icon name={icon} className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
          </span>
        ) : null}
        <div className="min-w-0">
          <p className="truncate text-[11px] font-medium text-ink-500">{label}</p>
          <p
            title={valueTitle}
            className="mt-0.5 text-lg font-extrabold leading-7 tracking-tight text-ink-900 tabular"
          >
            {value}
          </p>
          {hint ? (
            <p className="mt-1 truncate text-xs font-medium text-ink-500">
              {hint}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function EmptyState({
  title,
  description,
  icon = "inbox",
  action,
}: {
  title: string;
  description?: string;
  icon?: IconName;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-400 ring-1 ring-inset ring-ink-200">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <p className="text-sm font-bold text-ink-700">{title}</p>
      {description ? (
        <p className="mt-1 max-w-sm text-xs leading-6 text-ink-500">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  actions,
  eyebrow,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <div
      className="mb-5 flex flex-wrap items-end justify-between gap-3"
      data-tour-id="page-header"
    >
      <div className="relative ps-3.5">
        <span
          aria-hidden="true"
          className="absolute inset-y-0 start-0 w-1 rounded-full bg-brand-500"
        />
        {eyebrow ? (
          <p className="mb-1 text-[11px] font-bold text-brand-600">{eyebrow}</p>
        ) : null}
        <h1 className="text-lg font-extrabold tracking-tight text-ink-900 sm:text-2xl">
          {title}
        </h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-xs leading-6 text-ink-500 sm:text-sm">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2">{actions}</div>
      ) : null}
    </div>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <svg
      className={cn("h-4 w-4 animate-spin", className)}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        stroke="currentColor"
        strokeWidth="3"
        opacity="0.25"
      />
      <path
        d="M21 12a9 9 0 0 0-9-9"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MODAL_FOCUSABLE =
  'a[href], button:not([disabled]):not([data-modal-close]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function modalFocusables(panel: HTMLElement): HTMLElement[] {
  return Array.from(panel.querySelectorAll<HTMLElement>(MODAL_FOCUSABLE)).filter(
    (element) => element.getClientRects().length > 0,
  );
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const descriptionId = useId();

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";

    const timer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const [first] = modalFocusables(panel);
      (first ?? panel).focus({ preventScroll: true });
    }, 0);

    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const trapFocus = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab") return;
    const panel = panelRef.current;
    if (!panel) return;
    const items = modalFocusables(panel);
    if (items.length === 0) {
      event.preventDefault();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement as HTMLElement | null;
    if (event.shiftKey) {
      if (active === first || active === panel) {
        event.preventDefault();
        last.focus();
      }
    } else if (active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-950/50 backdrop-blur-[2px] sm:items-center sm:p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        onKeyDown={trapFocus}
        className={cn(
          "fade-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl outline-none sm:rounded-3xl",
          wide ? "sm:max-w-3xl" : "sm:max-w-lg",
        )}
      >
        <div
          aria-hidden="true"
          className="h-1 w-full bg-brand-600"
        />
        <div className="sticky top-0 z-10 flex items-start justify-between gap-3 border-b border-ink-100 bg-white px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink-900">{title}</h2>
            {description ? (
              <p id={descriptionId} className="mt-1 text-xs text-ink-500">
                {description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            data-modal-close
            className="rounded-lg p-1.5 text-ink-400 transition hover:bg-ink-100 hover:text-ink-700"
            aria-label="بستن"
          >
            <Icon name="x" className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer ? (
          <div className="sticky bottom-0 flex flex-wrap justify-end gap-2 border-t border-ink-100 bg-white px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
