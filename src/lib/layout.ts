import {
  CAPTION_GAP_PX,
  CAPTION_MIN_PX,
  DOODLE_MAX_PX,
  DOODLE_STAGE_SHARE,
  DOODLE_WORLD_SIZE,
  HINT_GAP_PX,
  HINT_MARGIN_PX,
  HINT_NUDGE_PX,
  PHONE_LANDSCAPE_MAX_HEIGHT,
  RESUME_CLEARANCE_PX,
  SIDE_DOODLE_CENTER,
  SIDE_DOODLE_HEIGHT_SHARE,
  SIDE_DOODLE_WIDTH_SHARE,
  STAGE_MARGIN_PX,
  STROKE_WIDTH,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from '../constants/animations';

interface Size {
  width: number;
  height: number;
}

interface TextHeights {
  stackedCaptions: number[];
  sideCaptions: number[] | null;
  hint: number;
}

interface DoodleBox {
  size: number;
  centerX: number;
  top: number;
}

export interface Layout {
  sideBySide: boolean;
  centerWorldX: number;
  centerWorldY: number;
  doodleScale: number;
  stackedCaptionTops: number[];
  stackedHintTop: number;
  hintStroke: number;
}

export const isPhoneLandscape = ({ width, height }: Size): boolean =>
  height < PHONE_LANDSCAPE_MAX_HEIGHT && width > height;

const gapBelow = (doodleSize: number): number => (doodleSize > 0 ? CAPTION_GAP_PX : 0);

const doodleBesideCaptions = ({ width, height }: Size): DoodleBox => {
  const size = Math.min(SIDE_DOODLE_HEIGHT_SHARE * height, SIDE_DOODLE_WIDTH_SHARE * width);
  return { size, centerX: SIDE_DOODLE_CENTER * width, top: (height - size) / 2 };
};

const doodleAboveCaptions = ({ width, height }: Size, captionBand: number): DoodleBox => {
  const room = height - 2 * STAGE_MARGIN_PX - CAPTION_GAP_PX - captionBand;
  const size = Math.max(
    0,
    Math.min(DOODLE_STAGE_SHARE * Math.min(width, height), DOODLE_MAX_PX, room)
  );
  const top = (height - (size + gapBelow(size) + captionBand)) / 2;
  return { size, centerX: width / 2, top: Math.max(STAGE_MARGIN_PX, top) };
};

export const layoutStage = (stage: Size, text: TextHeights): Layout => {
  const sideBySide =
    text.sideCaptions !== null &&
    RESUME_CLEARANCE_PX + Math.max(...text.sideCaptions) <= stage.height;
  const captionBand = Math.max(CAPTION_MIN_PX, ...text.stackedCaptions);
  const { size, centerX, top } = sideBySide
    ? doodleBesideCaptions(stage)
    : doodleAboveCaptions(stage, captionBand);

  const pxPerUnit = Math.max(stage.width / WORLD_WIDTH, stage.height / WORLD_HEIGHT);
  const captionBandTop = top + size + gapBelow(size);
  const stackedCaptionTops = text.stackedCaptions.map((captionHeight) =>
    Math.max(captionBandTop, Math.min(RESUME_CLEARANCE_PX, stage.height - captionHeight))
  );
  const openingCaptionBottom = stackedCaptionTops[0] + text.stackedCaptions[0];
  const lowestHintTop = stage.height - text.hint - HINT_NUDGE_PX - HINT_MARGIN_PX;

  return {
    sideBySide,
    centerWorldX: WORLD_WIDTH / 2 + (centerX - stage.width / 2) / pxPerUnit,
    centerWorldY: WORLD_HEIGHT / 2 + (top + size / 2 - stage.height / 2) / pxPerUnit,
    doodleScale: size / (DOODLE_WORLD_SIZE * pxPerUnit),
    stackedCaptionTops,
    stackedHintTop: Math.min(openingCaptionBottom + HINT_GAP_PX, lowestHintTop),
    hintStroke: Math.max(1, (STROKE_WIDTH * size) / DOODLE_WORLD_SIZE),
  };
};
