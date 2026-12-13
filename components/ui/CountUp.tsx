"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/**
 * Shows a stat like "350+" or "60k+". The real number is in the server HTML (so crawlers,
 * slow connections and no-JS visitors never see zeros); once the stat is about to scroll into
 * view it counts up from zero.
 */
export default function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px 200px 0px" });
  const [, num, suffix] = value.match(/^(\d+)(.*)$/) ?? [, "", value];
  const target = Number(num);
  const [n, setN] = useState(target);

  useEffect(() => {
    if (reduce || !num || !inView) return;
    setN(0);
    const controls = animate(0, target, {
      duration: 1.6,
      delay,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setN(Math.round(v)),
      onComplete: () => setN(target),
    });
    return () => controls.stop();
  }, [reduce, num, target, delay, inView]);

  return (
    <span ref={ref} className="tabular-nums">
      {num ? n : ""}
      {suffix}
    </span>
  );
}
