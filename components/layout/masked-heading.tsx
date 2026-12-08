"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";

export function MaskedHeading({
  text,
  as = "h1",
  className = "",
}: {
  text: string;
  as?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.from(el.querySelectorAll("[data-letter]"), {
        yPercent: 110,
        duration: 1,
        ease: "power4.out",
        stagger: 0.02,
      });
    }, el);
    return () => ctx.revert();
  }, [text]);

  const Tag = as as any;
  return (
    <Tag ref={ref} aria-label={text} className={className}>
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true" className="mr-[0.25em] -my-[0.1em] inline-block overflow-hidden py-[0.1em] align-bottom">
          {word.split("").map((ch, c) => (
            <span key={c} data-letter className="inline-block">
              {ch}
            </span>
          ))}
        </span>
      ))}
    </Tag>
  );
}