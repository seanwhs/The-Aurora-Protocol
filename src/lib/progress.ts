/** Remembers where someone stopped reading (page or chapter), on this device only. */
const key = (id: string) => `aurora:progress:${id}`

export function getProgress(id: string): string | null {
  try { return localStorage.getItem(key(id)) } catch { return null }
}
export function setProgress(id: string, value: string) {
  try { localStorage.setItem(key(id), value) } catch { /* ignore */ }
}
export function clearProgress(id: string) {
  try { localStorage.removeItem(key(id)) } catch { /* ignore */ }
}
