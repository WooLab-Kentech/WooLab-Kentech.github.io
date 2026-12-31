(() => {
  const version = 'PREVIEW_BUILD_ID'
  if (!/^https?:$/.test(location.protocol)) return
  let busy = false
  async function check() {
    if (busy || document.hidden || !navigator.onLine) return
    busy = true
    try {
      const url = new URL('./index.html', location.href)
      url.searchParams.set('check', Date.now())
      const response = await fetch(url, {cache:'no-store'})
      if (!response.ok) return
      const next = (await response.text()).match(/const version = '([a-f0-9]{16})'/)?.[1]
      if (!next || next === version) return
      const target = new URL(location.href)
      target.searchParams.set('v', next)
      if (target.href !== location.href) location.replace(target.href)
    } catch { /* Retry on the next interval after a network interruption. */ }
    finally { busy = false }
  }
  document.addEventListener('visibilitychange', check)
  window.addEventListener('online', check)
  setInterval(check, 20000)
})()
