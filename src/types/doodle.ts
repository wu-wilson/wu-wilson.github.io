/** The doodle geometry types, fixed in length (`NP`, `NS`) so any doodle morphs into any other. */

/** A point `[x, y]` in the SVG's `1600×900` world coordinates. */
export type Point = [number, number];

/** One pen stroke: an ordered list of `NP` points, drawn as a smooth (or sharp) polyline. */
export type Stroke = Point[];

/** One finished doodle: a fixed set of `NS` strokes. Stages morph into each other stroke-for-stroke. */
export type Stage = Stroke[];
