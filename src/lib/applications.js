// Applications are stored in the browser (localStorage) so the site works without a backend.
// Replace these functions with API calls when you connect a real server.
const KEY = 'hospital-applications'

export function getApplications() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? [] } catch { return [] }
}
export function saveApplication(app) {
  const all = getApplications()
  const record = { ...app, id: crypto.randomUUID(), status: 'New', submittedAt: new Date().toISOString() }
  localStorage.setItem(KEY, JSON.stringify([record, ...all]))
  return record
}
export function updateApplication(id, patch) {
  const all = getApplications().map((a) => (a.id === id ? { ...a, ...patch } : a))
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}
export function deleteApplication(id) {
  const all = getApplications().filter((a) => a.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
  return all
}
