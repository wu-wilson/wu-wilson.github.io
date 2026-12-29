export type Point = [number, number];
export type Stroke = Point[];
export type Stage = [
  Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke,
  Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke,
];
export type PerStage<T> = [T, T, T, T, T, T, T];
