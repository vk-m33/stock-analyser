// localStorage wrapper: AES-256-GCM via Web Crypto + PBKDF2.
// NOTE: the passphrase is compiled into the bundle — this is obfuscation, not
// true encryption. Data is protected from casual inspection; a determined reader
// with access to the bundle can recover the key. Rename if expectations change.

const _PASSPHRASE = 'sa-v1-7f3k9m2p-2024'
const _SALT = new TextEncoder().encode('stock-analyser-v1')
let _key = null

async function _getKey() {
  if (_key) return _key
  const raw = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(_PASSPHRASE),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  )
  _key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: _SALT, iterations: 100_000, hash: 'SHA-256' },
    raw,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  )
  return _key
}

export async function obfuscatedSet(storageKey, value) {
  try {
    const key = await _getKey()
    const iv = crypto.getRandomValues(new Uint8Array(12))
    const encoded = new TextEncoder().encode(JSON.stringify(value))
    const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded)
    const blob = new Uint8Array(iv.length + cipher.byteLength)
    blob.set(iv)
    blob.set(new Uint8Array(cipher), iv.length)
    localStorage.setItem(storageKey, btoa(String.fromCharCode(...blob)))
  } catch {
    // fall back to plain text if crypto unavailable (non-HTTPS dev)
    localStorage.setItem(storageKey, JSON.stringify(value))
  }
}

export async function obfuscatedGet(storageKey, fallback = null) {
  try {
    const stored = localStorage.getItem(storageKey)
    if (!stored) return fallback
    // attempt decryption first
    try {
      const key = await _getKey()
      const blob = Uint8Array.from(atob(stored), (c) => c.charCodeAt(0))
      const iv = blob.slice(0, 12)
      const data = blob.slice(12)
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data)
      return JSON.parse(new TextDecoder().decode(plain))
    } catch {
      // legacy plain-text data — migrate it
      const parsed = JSON.parse(stored)
      await obfuscatedSet(storageKey, parsed)
      return parsed
    }
  } catch {
    return fallback
  }
}
