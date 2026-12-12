import { useEffect, useRef } from "react";

export function useScrollFade(code: string) {
  const preRef = useRef<HTMLPreElement | null>(null);

  useEffect(() => {
    const pre = preRef.current;
    if (!pre) return;
    const update = () => {
      const more = pre.scrollWidth - pre.clientWidth - pre.scrollLeft > 2;
      const before = pre.scrollLeft > 2;
      pre.setAttribute("data-fade", more && before ? "both" : more ? "right" : before ? "left" : "none");
    };
    update();
    pre.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(pre);
    return () => {
      pre.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, [code]);

  return preRef;
}
