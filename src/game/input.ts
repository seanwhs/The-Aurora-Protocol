/** Shared, non-reactive input and position state so the render loop never triggers React renders. */
export const input = {
  keys: new Set<string>(),
  stick: { x: 0, y: 0 },
  target: null as { x: number; z: number } | null,
}
export const world = { x: 0, z: 2.2 }
export const BOUNDS = { x: 11.2, zMin: -7, zMax: 7.4 }
