export function isPast(date: Date) {
  return date.getTime() < Date.now();
}
