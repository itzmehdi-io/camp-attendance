import { useEffect, useRef } from "react";

/**
 * Opens the browser print dialog as soon as the print page is ready. The pages
 * are reached from Settings and from the seat page, so there is no preview
 * step that needs a second click.
 */
export function AutoPrint() {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;

    let timer = 0;
    let cancelled = false;
    const run = () => {
      if (!cancelled) window.print();
    };

    // Wait for the font and the client-rendered barcodes so the printed sheet
    // is identical to what the page shows.
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts?.ready) {
      fonts.ready.then(() => {
        timer = window.setTimeout(run, 150);
      });
    } else {
      timer = window.setTimeout(run, 250);
    }

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  return null;
}
