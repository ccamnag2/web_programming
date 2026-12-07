"use client";

import { useEffect, useRef, type MouseEvent } from "react";

type MenuTabsProps = {
  tabs: { id: number; name: string }[];
};

const SCROLL_DURATION_MS = 300;

function easeOutCubic(progress: number) {
  return 1 - Math.pow(1 - progress, 3);
}

export default function MenuTabs({ tabs }: MenuTabsProps) {
  const navRef = useRef<HTMLElement>(null);
  const frameRef = useRef<number | null>(null);

  const stopScroll = () => {
    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
  };

  // 스크롤 도중 사용자가 직접 휠이나 터치로 움직이면 애니메이션을 멈춘다.
  useEffect(() => {
    window.addEventListener("wheel", stopScroll, { passive: true });
    window.addEventListener("touchstart", stopScroll, { passive: true });

    return () => {
      window.removeEventListener("wheel", stopScroll);
      window.removeEventListener("touchstart", stopScroll);
      stopScroll();
    };
  }, []);

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, tabId: number) => {
    const target = document.getElementById(`tab-${tabId}`);

    if (!target) {
      return;
    }

    event.preventDefault();
    stopScroll();

    const navHeight = navRef.current?.offsetHeight ?? 0;
    const start = window.scrollY;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const destination = Math.min(
      Math.max(target.getBoundingClientRect().top + start - navHeight, 0),
      maxScroll,
    );

    history.replaceState(null, "", `#tab-${tabId}`);

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion || start === destination) {
      window.scrollTo(0, destination);
      return;
    }

    const startedAt = performance.now();

    const step = (now: number) => {
      const progress = Math.min((now - startedAt) / SCROLL_DURATION_MS, 1);
      window.scrollTo(0, start + (destination - start) * easeOutCubic(progress));

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(step);
      } else {
        frameRef.current = null;
      }
    };

    frameRef.current = requestAnimationFrame(step);
  };

  return (
    <nav
      ref={navRef}
      aria-label="메뉴 탭"
      className="sticky top-0 z-10 -mx-4 border-b border-[#f2f2f2] bg-white px-4 py-2"
    >
      <ul className="flex gap-2 overflow-x-auto">
        {tabs.map((tab) => (
          <li key={tab.id} className="shrink-0">
            <a
              href={`#tab-${tab.id}`}
              onClick={(event) => handleClick(event, tab.id)}
              className="block rounded-full border border-[#b5b5b5] bg-white px-4 py-2 text-sm"
            >
              {tab.name}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
