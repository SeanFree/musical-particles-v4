import { randRange } from './math'

declare global {
  interface Float32Array {
    get(index: number, spread: number): number[]
  }
}

export interface ArrayWithLength<N extends number, T> extends Array<T> {
  length: N
}

Float32Array.prototype.get = function (index = 0, spread = 0) {
  const t = index + spread
  const r = []

  for (let i = index; i < t; i++) {
    r.push(this[i])
  }

  return r
}

export const shuffle = <T = unknown>(arr: T[]) =>
  arr.slice().sort(() => randRange(1))

export const sortByAsc = <T extends object, K extends keyof T>(
  arr: T[],
  key: K,
): T[] =>
  arr.slice().sort((a, b) => `${a[key]}`.localeCompare(`${b[key]}`)) as T[]
