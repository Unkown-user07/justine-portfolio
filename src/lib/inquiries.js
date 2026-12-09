const STORAGE_KEY = 'freebuff.portfolio.inquiries'

function readAll() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

/**
 * Persists a contact inquiry and returns the stored record.
 * Stored in the app database (localStorage) so submissions survive a reload.
 */
export async function saveInquiry({ name, email, projectType, message }) {
  const record = {
    id: globalThis.crypto?.randomUUID?.() ?? `inq_${Date.now()}`,
    name: name.trim(),
    email: email.trim(),
    projectType,
    message: message.trim(),
    createdAt: new Date().toISOString(),
  }

  const all = readAll()
  all.unshift(record)
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(all.slice(0, 200)))
  // Simulated round-trip so the submit state feels honest.
  await new Promise((resolve) => setTimeout(resolve, 550))
  return record
}

export function getInquiries() {
  return readAll()
}
