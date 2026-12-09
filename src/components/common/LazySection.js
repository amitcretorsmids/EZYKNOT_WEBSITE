"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Scroll-triggered lazy loader using IntersectionObserver.
 * Defers mounting heavy below-the-fold sections until the user scrolls near them.
 */
export default function LazySection({
  children,
  minHeight = "240px",
  rootMargin = "250px",
  className = "",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      const id = setTimeout(() => setVisible(true), 0);
      return () => clearTimeout(id);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div
      ref={ref}
      style={!visible ? { minHeight } : undefined}
      className={className}
    >
      {visible ? children : null}
    </div>
  );
}
