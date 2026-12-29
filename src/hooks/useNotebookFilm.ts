import { useEffect, type RefObject } from 'react';

import { clamp01 } from '../lib/doodle';
import { anchorAt, LAST_STAGE, makeJitter, stageReveal, strokeAt } from '../lib/film';

import {
  BOIL_MS,
  CAPTION_GAP_PX,
  CAPTION_MIN_PX,
  DOODLE_MAX_PX,
  DOODLE_STAGE_SHARE,
  DOODLE_WORLD_SIZE,
  EASE,
  HINT_FADE,
  HINT_GAP_PX,
  HINT_MARGIN_PX,
  HINT_NUDGE_PX,
  PHONE_LANDSCAPE_MAX_HEIGHT,
  RESTORE_WAIT_MS,
  SETTLE_DISTANCE,
  SIDE_DOODLE_CENTER,
  SIDE_DOODLE_HEIGHT_SHARE,
  SIDE_DOODLE_WIDTH_SHARE,
  STAGE_MARGIN_PX,
  STROKE_WIDTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants/animations';

export function useNotebookFilm(rootRef: RefObject<HTMLElement>, reducedMotion: boolean): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const paths = Array.from(root.querySelectorAll<SVGPathElement>('[data-s]'));
    const anns = Array.from(root.querySelectorAll<HTMLElement>('[data-ann]'));
    const zoom = root.querySelector<SVGGElement>('[data-zoom]');
    const hint = root.querySelector<HTMLElement>('[data-hint]');
    if (!zoom || !hint) return;

    let cur = 0;
    let target = 0;
    let dirty = true;
    let measured = false;
    // Always measured (below) before they are first read; 0 is just a placeholder.
    let capH = 0;
    let sideCapH = 0;
    let openingCapH = 0;
    let hintH = 0;
    let jitter = makeJitter();
    let raf = 0;

    let stageW = 0;
    let stageH = 0;
    const measureStage = () => {
      const rect = root.getBoundingClientRect();
      stageW = rect.width;
      stageH = rect.height;
    };
    measureStage();

    const setColumn = (side: boolean) => {
      anns.forEach((g) => {
        g.style.left = side ? '56%' : '';
        g.style.width = side ? 'min(40vw, calc(44vw - env(safe-area-inset-right)))' : '';
        g.style.transform = side ? 'translateY(-50%)' : '';
      });
    };

    const paint = (p: number) => {
      const position = p * LAST_STAGE;

      // Two fixed screen bands per stage — drawing on top, caption below — so the caption
      // top sits at the same height for every stage. Phone landscape splits left/right instead.
      // 1600×900 mirrors DoodleStage's viewBox; 800/450 further down are its centre.
      const kSlice = Math.max(stageW / WORLD_WIDTH, stageH / WORLD_HEIGHT);
      const shortLandscape = stageH < PHONE_LANDSCAPE_MAX_HEIGHT && stageW > stageH;

      // Measure once, and again after a resize or the font load, each layout's caption column
      // applied first so a caption is never measured at another layout's width: the tallest
      // caption stacked under the drawing, stage 0's alone, the scroll cue, and, on a
      // phone-landscape stage, the tallest caption in the side column.
      if (!measured) {
        measured = true;
        if (shortLandscape) {
          setColumn(true);
          sideCapH = Math.max(...anns.map((g) => g.offsetHeight));
        }
        setColumn(false);
        const capHeights = anns.map((g) => g.offsetHeight);
        capH = Math.max(CAPTION_MIN_PX, ...capHeights);
        openingCapH = capHeights[0];
        hintH = hint.offsetHeight;
      }
      const landscape = shortLandscape && sideCapH <= stageH;
      setColumn(landscape);

      const capBand = landscape ? 0 : capH;
      const D = landscape
        ? Math.min(SIDE_DOODLE_HEIGHT_SHARE * stageH, SIDE_DOODLE_WIDTH_SHARE * stageW)
        : Math.max(
            0,
            Math.min(
              DOODLE_STAGE_SHARE * Math.min(stageW, stageH),
              DOODLE_MAX_PX,
              stageH - 2 * STAGE_MARGIN_PX - CAPTION_GAP_PX - capBand
            )
          );
      const gap = D > 0 ? CAPTION_GAP_PX : 0;
      const s = D / (DOODLE_WORLD_SIZE * kSlice);
      const unitTop = landscape
        ? (stageH - D) / 2
        : Math.max(STAGE_MARGIN_PX, (stageH - (D + gap + capBand)) / 2);
      const drawCX = landscape ? SIDE_DOODLE_CENTER * stageW : stageW / 2;
      const drawCY = unitTop + D / 2;
      const capTop = unitTop + D + gap;

      const [acx, acy] = anchorAt(position);
      const vbx = WORLD_WIDTH / 2 + (drawCX - stageW / 2) / kSlice;
      const vby = WORLD_HEIGHT / 2 + (drawCY - stageH / 2) / kSlice;
      zoom.setAttribute(
        'transform',
        'translate(' + (vbx - acx * s).toFixed(1) + ' ' + (vby - acy * s).toFixed(1) + ') scale(' + s.toFixed(4) + ')'
      );

      hint.style.opacity = p < HINT_FADE ? '1' : '0';
      hint.style.setProperty(
        '--hint-stroke',
        Math.max(1, (STROKE_WIDTH * D) / DOODLE_WORLD_SIZE).toFixed(2) + 'px'
      );
      if (landscape) {
        hint.style.top = 'auto';
        hint.style.bottom = 'calc(12px + env(safe-area-inset-bottom))';
      } else {
        hint.style.bottom = 'auto';
        hint.style.top =
          Math.round(
            Math.min(capTop + openingCapH + HINT_GAP_PX, stageH - hintH - HINT_NUDGE_PX - HINT_MARGIN_PX)
          ) + 'px';
      }

      paths.forEach((path, slot) => {
        const { d, opacity, fill } = strokeAt(position, slot, jitter[slot]);
        path.setAttribute('d', d);
        path.style.opacity = String(opacity);
        path.style.fill = fill > 0.01 ? 'currentColor' : 'none';
        path.style.fillOpacity = fill.toFixed(3);
      });

      anns.forEach((g, i) => {
        const v = stageReveal(position, i);
        g.style.clipPath = 'inset(-0.75em ' + ((1 - v) * 100).toFixed(2) + '% -0.75em 0)';
        g.style.pointerEvents = v > 0 ? 'auto' : 'none';
        g.style.top = landscape ? '50%' : Math.round(capTop) + 'px';
      });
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
    let trackH = document.documentElement.scrollHeight;
    const handleResize = () => {
      const lastStageH = stageH;
      const lastTrackH = trackH;
      measureStage();
      trackH = document.documentElement.scrollHeight;
      measured = false;
      dirty = true;
      if (target > 0 && stageH !== lastStageH && trackH !== lastTrackH) {
        window.scrollTo(0, target * scrollRange());
        heldY = window.scrollY;
      }
      handleScroll();
    };
    const observer = new ResizeObserver(handleResize);
    [root, ...anns, hint].forEach((el) => observer.observe(el));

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
      const i = anns.findIndex((g) => g.contains(focused));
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
      measured = false;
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
