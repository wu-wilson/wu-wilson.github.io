import { useEffect, type RefObject } from 'react';

import { clamp01 } from '../lib/doodle';
import { anchorAt, LAST_STAGE, makeJitter, stageReveal, strokeAt } from '../lib/film';
import { isPhoneLandscape, layoutStage, type Layout } from '../lib/layout';

import {
  BOIL_MS,
  EASE,
  HINT_FADE,
  RESTORE_WAIT_MS,
  SETTLE_DISTANCE,
} from '../constants/animations';

export function useNotebookFilm(rootRef: RefObject<HTMLElement>, reducedMotion: boolean): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-s]'));
    const captions = Array.from(root.querySelectorAll<HTMLElement>('[data-ann]'));
    const doodle = root.querySelector<SVGGElement>('[data-zoom]');
    const hint = root.querySelector<HTMLElement>('[data-hint]');
    if (!doodle || !hint) return;

    let cur = 0;
    let target = 0;
    let dirty = true;
    let stageBox = root.getBoundingClientRect();
    let layout: Layout | null = null;
    let jitter = makeJitter();
    let raf = 0;

    const placeCaptions = (sideBySide: boolean) => {
      captions.forEach((caption) => {
        caption.style.left = sideBySide ? '56%' : '';
        caption.style.width = sideBySide ? 'min(40vw, calc(44vw - env(safe-area-inset-right)))' : '';
        caption.style.transform = sideBySide ? 'translateY(-50%)' : '';
      });
    };

    const captionHeights = (sideBySide: boolean): number[] => {
      placeCaptions(sideBySide);
      return captions.map((caption) => caption.offsetHeight);
    };

    const applyLayout = (): Layout => {
      const next = layoutStage(stageBox, {
        sideCaptions: isPhoneLandscape(stageBox) ? captionHeights(true) : [],
        stackedCaptions: captionHeights(false),
        hint: hint.offsetHeight,
      });
      placeCaptions(next.sideBySide);
      captions.forEach((caption) => {
        caption.style.top = next.sideBySide ? '50%' : `${Math.round(next.captionTop)}px`;
      });
      hint.style.top = next.sideBySide ? 'auto' : `${Math.round(next.hintTop)}px`;
      hint.style.bottom = next.sideBySide ? 'calc(12px + env(safe-area-inset-bottom))' : 'auto';
      hint.style.setProperty('--hint-stroke', `${next.hintStroke.toFixed(2)}px`);
      return next;
    };

    const paint = (progress: number) => {
      layout ??= applyLayout();
      const { doodleX, doodleY, doodleScale } = layout;
      const position = progress * LAST_STAGE;

      const [anchorX, anchorY] = anchorAt(position);
      const x = (doodleX - anchorX * doodleScale).toFixed(1);
      const y = (doodleY - anchorY * doodleScale).toFixed(1);
      doodle.setAttribute('transform', `translate(${x} ${y}) scale(${doodleScale.toFixed(4)})`);

      paths.forEach((path, slot) => {
        const { d, opacity, fill } = strokeAt(position, slot, jitter[slot]);
        path.setAttribute('d', d);
        path.style.opacity = String(opacity);
        path.style.fill = fill > 0.01 ? 'currentColor' : 'none';
        path.style.fillOpacity = fill.toFixed(3);
      });

      captions.forEach((caption, stage) => {
        const reveal = stageReveal(position, stage);
        caption.style.clipPath = `inset(-0.75em ${((1 - reveal) * 100).toFixed(2)}% -0.75em 0)`;
        caption.style.pointerEvents = reveal > 0 ? 'auto' : 'none';
      });

      hint.style.opacity = progress < HINT_FADE ? '1' : '0';
    };

    const scrollRange = () => document.documentElement.scrollHeight - window.innerHeight;
    let heldY: number | null = null;
    let awaitingScrollRestore = true;
    const handleScroll = () => {
      if (window.scrollY === heldY) return;
      heldY = null;
      const scrollRestored =
        awaitingScrollRestore && target === 0 && window.scrollY > window.innerHeight;
      const max = scrollRange();
      target = max > 0 ? clamp01(window.scrollY / max) : 0;
      if (scrollRestored) {
        cur = target;
        dirty = true;
      }
    };
    let trackHeight = document.documentElement.scrollHeight;
    const handleResize = () => {
      const lastStageHeight = stageBox.height;
      const lastTrackHeight = trackHeight;
      stageBox = root.getBoundingClientRect();
      trackHeight = document.documentElement.scrollHeight;
      layout = null;
      dirty = true;
      if (target > 0 && stageBox.height !== lastStageHeight && trackHeight !== lastTrackHeight) {
        window.scrollTo(0, target * scrollRange());
        heldY = window.scrollY;
      }
      handleScroll();
    };
    const observer = new ResizeObserver(handleResize);
    [root, ...captions, hint].forEach((el) => observer.observe(el));

    // The focus a browser restores when the window comes back
    let restoring: Element | null = null;
    const handleBlur = () => {
      restoring = document.activeElement;
    };
    const handleFocusIn = (event: FocusEvent) => {
      const focused = event.target;
      const restored = focused === restoring;
      restoring = null;
      if (restored || !(focused instanceof Element) || !focused.matches(':focus-visible')) return;
      const i = captions.findIndex((caption) => caption.contains(focused));
      if (i < 0) return;
      awaitingScrollRestore = false;
      window.scrollTo(0, (scrollRange() * i) / LAST_STAGE);
    };
    root.addEventListener('focusin', handleFocusIn);
    window.addEventListener('blur', handleBlur);

    let boil: ReturnType<typeof setInterval> | undefined;
    if (!reducedMotion) {
      boil = setInterval(() => {
        jitter = makeJitter();
        dirty = true;
      }, BOIL_MS);
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    handleScroll();
    // Start at the current position rather than easing up from stage 0, so a restarted engine (a
    // reduced-motion change, a reload with a restored scroll) never replays the film.
    cur = target;
    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    const handleLoad = () => {
      // WebKit can restore a reload's scroll after load
      restoreTimer = setTimeout(() => {
        handleScroll();
        awaitingScrollRestore = false;
      }, RESTORE_WAIT_MS);
    };
    if (document.readyState === 'complete') handleLoad();
    else window.addEventListener('load', handleLoad);
    document.fonts.ready.then(() => {
      layout = null;
      dirty = true;
    });

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const moving = cur !== target;
      if (moving) {
        cur += (target - cur) * (reducedMotion ? 1 : EASE);
        if (Math.abs(target - cur) < SETTLE_DISTANCE) cur = target;
      }
      if (moving || dirty) {
        dirty = false;
        paint(cur);
      }
    };
    loop();

    return () => {
      cancelAnimationFrame(raf);
      if (boil) clearInterval(boil);
      clearTimeout(restoreTimer);
      observer.disconnect();
      root.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleLoad);
    };
  }, [rootRef, reducedMotion]);
}
