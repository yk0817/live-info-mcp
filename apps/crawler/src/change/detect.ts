import { normalizeBody } from './normalize'

export async function contentHash(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export interface DetectInput {
  previousHash: string | null
  // 複数ページの source はページごとの本文。ページごとに正規化してからつなぐ（つないだ HTML を 1 文書として読むと 2 枚目の body が落ちる）
  html: string | readonly string[]
  ignoreSelectors?: readonly string[]
}

export interface DetectResult {
  changed: boolean
  hash: string
  normalized: string
}

// 初回（previousHash なし）は changed: true。同じ本文なら抽出に進まない。
export async function detectChange(input: DetectInput): Promise<DetectResult> {
  const pages = typeof input.html === 'string' ? [input.html] : input.html
  const normalized = pages.map((html) => normalizeBody(html, { ignoreSelectors: input.ignoreSelectors ?? [] })).join('\n')
  const hash = await contentHash(normalized)
  return { changed: input.previousHash === null || input.previousHash !== hash, hash, normalized }
}
