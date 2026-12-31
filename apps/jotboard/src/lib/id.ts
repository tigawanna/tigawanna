/** Short, collision-resistant ids for rows created in the browser. */
export function createId(prefix: string): string {
  const random = globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2);
  return `${prefix}_${random.replaceAll("-", "").slice(0, 16)}`;
}

export function now(): string {
  return new Date().toISOString();
}
