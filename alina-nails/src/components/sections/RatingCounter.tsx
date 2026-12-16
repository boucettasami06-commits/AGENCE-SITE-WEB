"use client";

import { useEffect, useRef } from "react";
import { useGsap, prefersReducedMotion } from "@/lib/gsap";

/** Compte jusqu'à la valeur quand l'élément entre à l'écran. */
export default function RatingCounter({ value, decimals = 0, className }: { value: number; decimals?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fmt = (v: number) => v.toFixed(decimals).replace(".", ",");

  const g = useGsap();

  useEffect(() => {
    const el = ref.current;
    if (!g || !el || prefersReducedMotion()) return;
    const { gsap } = g;
    const o = { v: 0 };
    el.textContent = fmt(0);
    const tween = gsap.to(o, {
      v: value,
      duration: 2.2,
      ease: "power3.out",
      paused: true,
      onUpdate: () => {
        el.textContent = fmt(o.v);
      },
    });
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        tween.play();
        io.disconnect();
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      tween.kill();
      el.textContent = fmt(value);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [g, value, decimals]);

  return (
    <span ref={ref} className={className}>
      {fmt(value)}
    </span>
  );
}
