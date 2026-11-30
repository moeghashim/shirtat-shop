export function reviewCountLabel(count: number): string {
  return count === 1 ? "1 design waiting for review" : `${count} designs waiting for review`;
}
