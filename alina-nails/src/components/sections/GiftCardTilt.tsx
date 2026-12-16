"use client";

import { useRef, type ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation, useMotionValue, useSpring, useTransform, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";

/** Carte cadeau chromée qui s'incline et capte la lumière au survol (Framer Motion, ressorts). */
export default function GiftCardTilt({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, { stiffness: 120, damping: 18 });
  const sy = useSpring(py, { stiffness: 120, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-14, 14]);
  const rotateX = useTransform(sy, [0, 1], [10, -10]);
  const glareX = useTransform(sx, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(sy, [0, 1], ["0%", "100%"]);
  const glare = useTransform(
    [glareX, glareY],
    ([x, y]) => `radial-gradient(circle at ${x} ${y}, rgba(255,255,255,.85), transparent 55%)`,
  );

  const onMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    px.set(0.5);
    py.set(0.5);
  };

  return (
    <LazyMotion features={domAnimation} strict>
    <MotionConfig reducedMotion="user">
    <div ref={ref} onPointerMove={onMove} onPointerLeave={reset} className="[perspective:1200px]">
      <m.div style={{ rotateX, rotateY, transformStyle: "preserve-3d" }} className="relative">
        {children}
        <m.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[18px] mix-blend-soft-light"
          style={{ background: glare }}
        />
      </m.div>
    </div>
    </MotionConfig>
    </LazyMotion>
  );
}
