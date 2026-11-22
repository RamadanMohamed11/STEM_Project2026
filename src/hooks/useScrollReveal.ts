import { useEffect, useRef } from 'react'

/** Reveal each marked item once as it reaches the viewport. */
export function useScrollReveal<T extends HTMLElement>(contentKey?: string) {
  const root = useRef<T>(null)

  useEffect(() => {
    if (
      !root.current ||
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          target.setAttribute('data-revealed', '')
          observer.unobserve(target)
        }
      },
      { rootMargin: '0px 0px 40px', threshold: 0.08 },
    )

    root.current
      .querySelectorAll('[data-scroll-reveal]:not([data-revealed])')
      .forEach((element) => observer.observe(element))

    return () => observer.disconnect()
  }, [contentKey])

  return root
}
