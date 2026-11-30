/** Índice de la siguiente diapositiva (dir = 1) o la anterior (dir = -1), de forma circular. */
export function nextIndex(current: number, length: number, dir: 1 | -1): number {
  if (length <= 0) return 0;
  return (((current + dir) % length) + length) % length;
}
