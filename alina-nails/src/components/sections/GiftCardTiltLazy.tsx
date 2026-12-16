"use client";

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";

/**
 * Charge Framer Motion (≈ 45 Ko) seulement quand la carte cadeau approche
 * de l'écran, sur un écran avec souris. Avant cela, la carte est statique.
 */
export default function GiftCardTiltLazy({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [Tilt, setTilt] = useState<ComponentType<{ children: ReactNode }> | null>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        import("./GiftCardTilt").then((m) => setTilt(() => m.default));
      },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{Tilt ? <Tilt>{children}</Tilt> : <div className="[perspective:1200px]">{children}</div>}</div>;
}
