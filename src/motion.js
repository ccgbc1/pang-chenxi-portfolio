import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const motionAllowed = '(prefers-reduced-motion: no-preference)'
const out = 'power4.out'
const titleScrollEnd = 'clamp(top 71%)'
const entranceEnd = { xPercent: 0, y: 0, scale: 1, opacity: 1, ease: out, clearProps: 'transform,opacity' }

// The letter stagger follows React Bits ScrollFloat (see public/licenses/react-bits.txt).
function floatLetters(timeline, text, position, duration, stagger) {
  timeline.fromTo(text.querySelectorAll('.scroll-float-char'), {
    opacity: 0, xPercent: -23, yPercent: 144, scaleX: .73, scaleY: 1.17, rotation: -6,
    transformOrigin: '50% 70%',
  }, {
    opacity: 1, xPercent: 0, yPercent: 0, scaleX: 1, scaleY: 1, rotation: 0, duration, stagger,
    ease: 'power3.out',
    clearProps: 'transform,transformOrigin,opacity',
  }, position)
}

export function useScrollFloat(textRef, text, scroll) {
  useLayoutEffect(() => {
    if (!scroll) return

    const element = textRef.current
    const media = gsap.matchMedia()
    media.add(motionAllowed, () => {
      const timeline = gsap.timeline({
        scrollTrigger: {
          trigger: element,
          start: 'clamp(top 94%)',
          end: titleScrollEnd,
          scrub: .62,
          once: true,
        },
      })
      floatLetters(timeline, element, 0, 1.44, .078)
    })
    return () => media.revert()
  }, [textRef, text, scroll])
}

function enter(timeline, targets, position, { xPercent = 0, y = 34, scale = .92, duration = 1.05, stagger = 0 } = {}) {
  timeline.fromTo(targets, { xPercent, y, scale, opacity: 0 }, {
    ...entranceEnd, duration, stagger,
  }, position)
}

function openingSequence(root, played) {
  if (played.current || window.scrollY > 32 || (location.hash && location.hash !== '#home')) return

  const finishOnScroll = () => {
    if (window.scrollY > 48) finish()
  }
  const cleanUp = () => {
    window.removeEventListener('scroll', finishOnScroll)
    window.removeEventListener('hashchange', finish)
    root.removeEventListener('focusin', finish)
  }
  const timeline = gsap.timeline({
    onComplete: () => {
      played.current = true
      cleanUp()
    },
  })

  function finish() {
    timeline.progress(1)
  }

  timeline.fromTo(root.querySelector('.hero-scene'), { scale: 1.24, xPercent: -2.6, yPercent: 6 }, {
    scale: 1, xPercent: 0, yPercent: 0, duration: 2.24, ease: 'power3.out', clearProps: 'transform',
  }, 0)
  enter(timeline, root.querySelectorAll('.brand, .header-navigation, .header-actions'), .17, {
    y: -27, scale: .96, duration: .94, stagger: .09,
  })
  enter(timeline, root.querySelector('.hero-role'), .46, { y: 30, scale: .98 })
  floatLetters(timeline, root.querySelector('#hero-title'), .62, 1.5, .12)
  enter(timeline, root.querySelector('.hero-action-slot'), 1.48, { y: 39, scale: .82 })
  enter(timeline, root.querySelector('.hero-footer'), 1.65, { y: 27, scale: .99, duration: .95 })

  window.addEventListener('scroll', finishOnScroll, { passive: true })
  window.addEventListener('hashchange', finish)
  root.addEventListener('focusin', finish)
  return cleanUp
}

function sectionEntrance(heading) {
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: heading.querySelector('.scroll-float'), start: titleScrollEnd, once: true },
  })
  enter(timeline, heading.querySelector('.section-heading-label'), 0, { y: 23, scale: .98 })
  return timeline
}

export function usePortfolioMotion(rootRef) {
  const playedOpening = useRef(false)

  useLayoutEffect(() => {
    const root = rootRef.current
    const media = gsap.matchMedia()

    media.add(motionAllowed, () => {
      const cleanOpening = openingSequence(root, playedOpening)
      const work = sectionEntrance(root.querySelector('#work-title'))
      enter(work, root.querySelectorAll('.scene-tabs button'), .46, {
        xPercent: 11, y: 3, scale: .78, stagger: .065,
      })
      enter(work, root.querySelector('.scene-carousel'), .68, {
        xPercent: -4.5, y: 86, scale: .83, duration: 1.52,
      })
      enter(work, root.querySelector('.scene-details'), .84, {
        xPercent: -10, y: 29, scale: .94, duration: 1.24,
      })

      sectionEntrance(root.querySelector('#photo-title'))
      const about = sectionEntrance(root.querySelector('#about-title'))
      enter(about, root.querySelectorAll('.about-inner > img, .about-copy, .skill-list li'), .62, { stagger: .09 })

      const contact = sectionEntrance(root.querySelector('#contact-title'))
      enter(contact, root.querySelectorAll('.email-row'), .65, { stagger: .14 })
      return cleanOpening
    })

    return () => media.revert()
  }, [rootRef])
}

export function useImageEntrances(gridRef, images) {
  useLayoutEffect(() => {
    const grid = gridRef.current
    const slots = [...grid.querySelectorAll('.image-slot')]
    const tile = (slot) => slot.firstElementChild
    const isPhotography = grid.classList.contains('photo-grid')
    const isStills = grid.classList.contains('scene-stills')
    const delay = isPhotography ? .52 : .12
    const media = gsap.matchMedia()

    media.add(motionAllowed, (context) => {
      gsap.set(slots.map(tile), {
        xPercent: (index) => index % 2 === 0 ? -12 : 12,
        y: isStills ? 9 : 64,
        scale: isStills ? .75 : .81,
        opacity: 0,
      })
      ScrollTrigger.batch(slots, {
        start: isPhotography ? 'clamp(top 82%)' : 'clamp(top 93%)',
        interval: .1,
        batchMax: 6,
        once: true,
        onEnter: (batch) => context.add(() => {
          gsap.to(batch.map(tile), {
            ...entranceEnd, duration: 1.24, delay, stagger: .12,
          })
        }),
      })
    })

    return () => media.revert()
  }, [gridRef, images])
}
