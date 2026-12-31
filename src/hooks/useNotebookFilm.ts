import { useCallback, useState, type RefCallback } from 'react';

import { useReducedMotion } from './useReducedMotion';

import { clamp01 } from '../lib/doodle';
import { anchorAt, captionReveal, LAST_DOODLE, makeJitter, strokeAt } from '../lib/film';
import { isPhoneLandscape, layoutStage, type Layout } from '../lib/layout';

import {
  BOIL_MS,
  EASE,
  HINT_FADE,
  HINT_NUDGE_PX,
  RESTORE_WAIT_MS,
  RESUME_CLEARANCE_PX,
  SETTLE_DISTANCE,
} from '../constants/animations';

const findMarked = <T extends Element>(root: HTMLElement, marker: string): T[] => {
  const found = Array.from(root.querySelectorAll<T>(`[${marker}]`));
  if (found.length === 0) throw new Error(`Nothing on the stage has the ${marker} marker`);
  return found;
};

export function useNotebookFilm(): RefCallback<HTMLElement> {
  const reducedMotion = useReducedMotion();
  const [crash, setCrash] = useState<unknown>();
  if (crash) throw crash;

  return useCallback((root) => {
    if (!root) return;

    const paths = findMarked<SVGPathElement>(root, 'data-s');
    const captions = findMarked<HTMLElement>(root, 'data-ann');
    const [drawing] = findMarked<SVGGElement>(root, 'data-zoom');
    const [hint] = findMarked<HTMLElement>(root, 'data-hint');

    const scrollRange = () => document.documentElement.scrollHeight - window.innerHeight;
    const scrollProgress = () => {
      const range = scrollRange();
      return range > 0 ? clamp01(window.scrollY / range) : 0;
    };

    let target = scrollProgress();
    let progress = target;
    let jitter = makeJitter();
    let stageBox = root.getBoundingClientRect();
    let layout: Layout | null = null;
    let dirty = true;
    let frame = 0;

    const invalidateLayout = () => {
      layout = null;
      dirty = true;
    };

    const placeCaptions = (sideBySide: boolean) => {
      captions.forEach((caption) => {
        caption.style.left = sideBySide ? '56%' : '';
        caption.style.width = sideBySide ? 'min(40vw, calc(44vw - env(safe-area-inset-right)))' : '';
        caption.style.transform = sideBySide
          ? `translateY(max(-50%, ${RESUME_CLEARANCE_PX - stageBox.height / 2}px))`
          : '';
      });
    };

    const measureCaptions = (sideBySide: boolean): number[] => {
      placeCaptions(sideBySide);
      return captions.map((caption) => caption.offsetHeight);
    };

    const applyLayout = (): Layout => {
      const next = layoutStage(stageBox, {
        sideCaptions: isPhoneLandscape(stageBox) ? measureCaptions(true) : null,
        stackedCaptions: measureCaptions(false),
        hint: hint.offsetHeight,
      });
      placeCaptions(next.sideBySide);
      captions.forEach((caption, doodle) => {
        caption.style.top = next.sideBySide ? '50%' : `${Math.round(next.stackedCaptionTops[doodle])}px`;
      });
      hint.style.top = next.sideBySide ? 'auto' : `${Math.round(next.stackedHintTop)}px`;
      hint.style.bottom = next.sideBySide ? 'calc(12px + env(safe-area-inset-bottom))' : 'auto';
      hint.style.setProperty('--hint-stroke', `${next.hintStroke.toFixed(2)}px`);
      return next;
    };

    const paint = () => {
      layout ??= applyLayout();
      const { centerWorldX, centerWorldY, doodleScale } = layout;
      const position = progress * LAST_DOODLE;

      const [anchorX, anchorY] = anchorAt(position);
      const x = (centerWorldX - anchorX * doodleScale).toFixed(1);
      const y = (centerWorldY - anchorY * doodleScale).toFixed(1);
      drawing.setAttribute('transform', `translate(${x} ${y}) scale(${doodleScale.toFixed(4)})`);

      paths.forEach((path, slot) => {
        const { d, opacity, fill } = strokeAt(position, slot, jitter[slot]);
        path.setAttribute('d', d);
        path.style.opacity = String(opacity);
        path.style.fill = fill > 0.01 ? 'currentColor' : 'none';
        path.style.fillOpacity = fill.toFixed(3);
      });

      captions.forEach((caption, doodle) => {
        const reveal = captionReveal(position, doodle);
        caption.style.clipPath = `inset(-0.75em ${((1 - reveal) * 100).toFixed(2)}% -0.75em 0)`;
        caption.style.pointerEvents = reveal > 0 ? 'auto' : 'none';
      });

      hint.style.opacity = progress < HINT_FADE ? '1' : '0';
    };

    let heldY: number | null = null;
    let awaitingScrollRestore = true;
    const handleScroll = () => {
      if (window.scrollY === heldY) return;
      heldY = null;
      const looksRestored =
        awaitingScrollRestore && target === 0 && window.scrollY > window.innerHeight;
      target = scrollProgress();
      if (looksRestored) {
        progress = target;
        dirty = true;
      }
    };

    let trackHeight = document.documentElement.scrollHeight;
    const handleResize = () => {
      const previousStageHeight = stageBox.height;
      const previousTrackHeight = trackHeight;
      stageBox = root.getBoundingClientRect();
      trackHeight = document.documentElement.scrollHeight;
      invalidateLayout();
      if (target > 0 && stageBox.height !== previousStageHeight && trackHeight !== previousTrackHeight) {
        window.scrollTo(0, target * scrollRange());
        heldY = window.scrollY;
      } else {
        handleScroll();
      }
    };

    // The focus a browser restores when the window comes back
    let focusBeforeBlur: Element | null = null;
    const handleBlur = () => {
      focusBeforeBlur = document.activeElement;
    };
    const handleFocusIn = (event: FocusEvent) => {
      const focused = event.target;
      const focusRestored = focused === focusBeforeBlur;
      focusBeforeBlur = null;
      if (focusRestored || !(focused instanceof Element) || !focused.matches(':focus-visible')) return;
      const doodle = captions.findIndex((caption) => caption.contains(focused));
      if (doodle < 0) return;
      awaitingScrollRestore = false;
      window.scrollTo(0, (scrollRange() * doodle) / LAST_DOODLE);
    };

    let restoreTimer: ReturnType<typeof setTimeout> | undefined;
    const handleLoad = () => {
      // WebKit can restore a reload's scroll after load
      restoreTimer = setTimeout(() => {
        handleScroll();
        awaitingScrollRestore = false;
      }, RESTORE_WAIT_MS);
    };

    const loop = () => {
      if (progress !== target || dirty) {
        progress += (target - progress) * (reducedMotion ? 1 : EASE);
        if (Math.abs(target - progress) < SETTLE_DISTANCE) progress = target;
        dirty = false;
        try {
          paint();
        } catch (error) {
          setCrash(error);
          return;
        }
      }
      frame = requestAnimationFrame(loop);
    };

    document.fonts.ready.then(invalidateLayout);
    hint.style.setProperty('--hint-nudge', `${HINT_NUDGE_PX}px`);
    const observer = new ResizeObserver(handleResize);
    [root, ...captions, hint].forEach((el) => observer.observe(el));
    const boil = reducedMotion
      ? undefined
      : setInterval(() => {
          jitter = makeJitter();
          dirty = true;
        }, BOIL_MS);
    root.addEventListener('focusin', handleFocusIn);
    window.addEventListener('blur', handleBlur);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    if (document.readyState === 'complete') handleLoad();
    else window.addEventListener('load', handleLoad);
    loop();

    return () => {
      cancelAnimationFrame(frame);
      clearInterval(boil);
      clearTimeout(restoreTimer);
      observer.disconnect();
      root.removeEventListener('focusin', handleFocusIn);
      window.removeEventListener('blur', handleBlur);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('load', handleLoad);
    };
  }, [reducedMotion]);
}
