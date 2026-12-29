'use client'

import Script from 'next/script'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import {
  isPortfolioUrl,
  linkEvent,
  pageUrl,
  portfolioOrigin,
  referrerOrigin,
} from './portfolio-analytics'

type Payload = {
  url: string
  referrer: string
  title: string
  name?: string
  data?: Record<string, string>
}

declare global {
  interface Window {
    umami?: { track: (prepare: (payload: Payload) => Payload) => Promise<void> }
    portfolioBeforeSend?: (type: string, payload: Payload) => Payload | null
  }
}

function trackingAllowed() {
  const browser = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string }
  const dnt = (window as Window & { doNotTrack?: string }).doNotTrack
  return (
    isPortfolioUrl(new URL(location.href)) &&
    !browser.globalPrivacyControl &&
    ![dnt, browser.doNotTrack, browser.msDoNotTrack].some(
      (value) => value === '1' || value === 'yes'
    )
  )
}

function observeArticle(body: HTMLElement, track: () => void) {
  let visibleSince = document.hidden ? undefined : performance.now()
  let visibleMs = 0
  let reachedDepth = false
  let timer: ReturnType<typeof setTimeout>
  let frame = 0

  function check() {
    clearTimeout(timer)
    if (visibleSince === undefined || document.hidden) return
    const bounds = body.getBoundingClientRect()
    reachedDepth ||= bounds.height > 0 && bounds.top + bounds.height * 0.75 <= innerHeight
    const remaining = 45_000 - visibleMs - (performance.now() - visibleSince)
    if (remaining > 0) timer = setTimeout(check, remaining)
    else if (reachedDepth) {
      cleanup()
      track()
    }
  }

  function scheduleCheck() {
    if (frame) return
    frame = requestAnimationFrame(() => {
      frame = 0
      check()
    })
  }

  function visibilityChanged() {
    if (visibleSince !== undefined) visibleMs += performance.now() - visibleSince
    visibleSince = document.hidden ? undefined : performance.now()
    check()
  }

  function cleanup() {
    clearTimeout(timer)
    cancelAnimationFrame(frame)
    window.removeEventListener('scroll', scheduleCheck)
    window.removeEventListener('resize', scheduleCheck)
    document.removeEventListener('visibilitychange', visibilityChanged)
  }

  window.addEventListener('scroll', scheduleCheck, { passive: true })
  window.addEventListener('resize', scheduleCheck)
  document.addEventListener('visibilitychange', visibilityChanged)
  check()
  return cleanup
}

export default function PortfolioAnalytics({ id, src }: { id: string; src: string }) {
  const pathname = usePathname()
  const [enabled, setEnabled] = useState(false)
  const [restores, setRestores] = useState(0)
  const visit = useRef<Payload>(null)
  const pending = useRef<Payload[] | null>([])
  const ready = useRef(false)

  useEffect(() => {
    if (!trackingAllowed()) return
    window.portfolioBeforeSend = (type, payload) => {
      if (type !== 'event' || !trackingAllowed()) return null
      const url = new URL(payload.url, portfolioOrigin)
      if (!isPortfolioUrl(url)) return null
      return { ...payload, url: pageUrl(url), referrer: referrerOrigin(payload.referrer) }
    }
    const start = requestAnimationFrame(() => setEnabled(true))
    function restore(event: PageTransitionEvent) {
      if (!event.persisted) return
      visit.current = null
      setRestores((count) => count + 1)
    }
    window.addEventListener('pageshow', restore)
    return () => {
      cancelAnimationFrame(start)
      window.removeEventListener('pageshow', restore)
    }
  }, [])

  useEffect(() => {
    if (!trackingAllowed()) return
    function report(event: Payload) {
      if (ready.current) void window.umami?.track((payload) => ({ ...payload, ...event }))
      else pending.current?.push(event)
    }
    const url = new URL(location.href)
    const clean = pageUrl(url)
    if (!visit.current || new URL(visit.current.url).pathname !== new URL(clean).pathname) {
      const referrer = referrerOrigin(visit.current?.url || document.referrer)
      visit.current = { url: clean, referrer, title: document.title }
      report(visit.current)
    }

    function track(name: string, data: Record<string, string>) {
      const current = visit.current
      if (current) report({ ...current, name, data })
    }

    function click(event: MouseEvent) {
      if (event.button !== (event.type === 'auxclick' ? 1 : 0)) return
      const anchor = event.target instanceof Element && event.target.closest('a[href]')
      if (!(anchor instanceof HTMLAnchorElement)) return
      const action = linkEvent(url, new URL(anchor.href), anchor.hasAttribute('data-cv-download'))
      if (action) track(action.name, action.data)
    }

    document.addEventListener('click', click, true)
    document.addEventListener('auxclick', click, true)
    const body = document.querySelector<HTMLElement>('[data-article-body]')
    const slug = body?.dataset.articleBody
    const stopReading =
      body && slug
        ? observeArticle(body, () => {
            if (new URL(location.href).pathname !== url.pathname) return
            track('article_read', { source_type: 'article', source_slug: slug })
          })
        : undefined
    return () => {
      document.removeEventListener('click', click, true)
      document.removeEventListener('auxclick', click, true)
      stopReading?.()
    }
  }, [pathname, restores])

  return enabled ? (
    <Script
      id="portfolio-umami"
      src={src}
      referrerPolicy="no-referrer"
      data-website-id={id}
      data-domains={new URL(portfolioOrigin).hostname}
      data-auto-pageview="false"
      data-do-not-track="true"
      data-exclude-hash="true"
      data-before-send="portfolioBeforeSend"
      onReady={() => {
        ready.current = true
        pending.current?.forEach((event) => {
          void window.umami?.track((payload) => ({ ...payload, ...event }))
        })
        pending.current = null
      }}
      onError={() => {
        pending.current = null
      }}
    />
  ) : null
}
