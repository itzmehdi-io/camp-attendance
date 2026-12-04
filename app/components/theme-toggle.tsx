import { useEffect, useState } from "react";
import { Icon } from "./icons";

const STORAGE_KEY = "camp-theme";

/** Light/dark switch shared by the home page and both admin/member panels. */
export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    document.documentElement.style.colorScheme = next ? "dark" : "light";
    try {
      localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
    } catch {
      // storage may be unavailable; the toggle still works for this session
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "حالت روز" : "حالت شب"}
      title={dark ? "حالت روز" : "حالت شب"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-ink-200 bg-white text-ink-600 transition hover:border-brand-300 hover:text-brand-700"
    >
      <Icon name={dark ? "sun" : "moon"} className="h-4 w-4" />
    </button>
  );
}
