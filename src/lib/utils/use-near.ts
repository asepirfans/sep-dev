import { useEffect, useState, type RefObject } from "react";

/** True once the element is within a screen's height of being visible. */
export function useNear(ref: RefObject<Element | null>): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "100% 0px" }
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, [ref]);

  return near;
}
