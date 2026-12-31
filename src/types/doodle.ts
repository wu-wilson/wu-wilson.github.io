export type Point = [number, number];
export type Stroke = Point[];
export type Doodle = [
  Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke,
  Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke, Stroke,
];
export type PerDoodle<T> = [T, T, T, T, T, T, T];
