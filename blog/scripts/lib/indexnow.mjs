// IndexNow: tells Bing (and Yandex and others) that a URL is new or changed.
// Used by the full build (prerender.mjs) and by each publish (revalidate.mjs).

import { SITE_URL } from './pages.mjs'

// The key file is public/<key>.txt, served at /blog/<key>.txt. A key file inside
// /blog only covers URLs under /blog, which is all the blog submits.
const INDEXNOW_KEY = '38dcaec0900d4e9a86f958fea904473e'
const TIMEOUT_MS = 5000

/** Best effort: logs the answer and never throws, so it cannot fail a build or a publish. */
export async function pingIndexNow(urlList) {
  if (!urlList.length) return
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    console.log(`IndexNow ping: ${res.status} (${urlList.length} urls submitted to Bing/Yandex)`)
  } catch (e) {
    console.warn(`IndexNow ping failed (non-fatal): ${e.message}`)
  }
}

/** Whether the public site answers 200 for this URL, so a page that is not live is never announced. */
export async function isLive(url) {
  try {
    const res = await fetch(url, { method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) })
    return res.status === 200
  } catch {
    return false
  }
}
