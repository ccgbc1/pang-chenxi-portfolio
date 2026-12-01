import { useEffect, useRef, useState } from 'react'
import ColorBends from './ColorBends.jsx'
import GradualBlur from './GradualBlur.jsx'
import Work, { Photography } from './Gallery.jsx'
import { usePortfolioMotion } from './motion.js'
import PillNav from './PillNav.jsx'
import { PortfolioTransition, SocialLinks } from './PortfolioExtras.jsx'
import Prism from './Prism.jsx'
import ScrollFloat from './ScrollFloat.jsx'
import SectionHeading from './SectionHeading.jsx'
import { PortfolioButton } from './SpecularButton.jsx'
import TargetCursor from './TargetCursor.jsx'
import { contactBackdrop, heroMedia, profile, sceneLink, scenes } from './portfolio.js'

const navigation = [
  { id: 'home', label: '首页' },
  { id: 'work', label: '作品' },
  { id: 'photography', label: '摄影' },
  { id: 'about', label: '关于' },
]

const sectionIds = [...navigation.map(({ id }) => id), 'contact']
const navigationItems = navigation.map(({ id, label }) => ({ label, href: `#${id}` }))
const compactNavigation = '(max-width: 700px)'
const navigationStyle = {
  '--pn-h': 'var(--header-row-height)',
  '--pn-inner': 'calc(var(--header-row-height) - 2 * var(--pn-pad))',
  '--pn-font': 'var(--header-font-size)',
  '--pn-x': 'clamp(20px, 1vw, 24px)',
}
const prismColors = ['#91bbdc', '#596b9b', '#487288', '#b38a69']
const heroBendColors = ['#ff5c7a', '#8a5cff', '#00ffd1']

function Header() {
  const headerRef = useRef(null)
  const [active, setActive] = useState('home')
  const [compact, setCompact] = useState(() => window.matchMedia(compactNavigation).matches)

  useEffect(() => {
    const header = headerRef.current
    const sections = sectionIds.map((id) => document.getElementById(id))
    const media = window.matchMedia(compactNavigation)
    let frame = 0

    function updateHeader() {
      frame = 0
      const activeLine = header.getBoundingClientRect().bottom + 16
      const visibleSection = sections.findLast((section) => section.getBoundingClientRect().top <= activeLine)
      setActive(visibleSection?.id ?? 'home')
    }

    function scheduleUpdate() {
      if (!frame) frame = window.requestAnimationFrame(updateHeader)
    }

    function updateCompact() {
      setCompact(media.matches)
    }

    updateHeader()
    media.addEventListener('change', updateCompact)
    window.addEventListener('scroll', scheduleUpdate, { passive: true })
    window.addEventListener('resize', scheduleUpdate)
    return () => {
      media.removeEventListener('change', updateCompact)
      window.removeEventListener('scroll', scheduleUpdate)
      window.removeEventListener('resize', scheduleUpdate)
      window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <header ref={headerRef} className="site-header">
      <GradualBlur
        target="page"
        position="top"
        height="calc(var(--header-height) + 28px)"
        strength={1.6}
        layers={6}
        curve="ease-out"
        tint="rgba(8, 13, 15, 0.96)"
        autoHide
        zIndex={0}
      />
      <div className="header-inner">
        <a className="brand" href="#home" aria-label="Portfolio，返回首页">
          <span lang="en">PORTFOLIO</span>
        </a>
        <div className="header-navigation">
          <PillNav
            ariaLabel="网站导航"
            items={navigationItems}
            activeHref={`#${active}`}
            collapse={compact ? 'always' : 'never'}
            size={compact ? 'md' : 'lg'}
            style={navigationStyle}
            surface="glass"
            itemStyle="plain"
            hoverEffect="glide"
            indicator="pill"
            highlightColor="#ffffff"
            barColor="rgba(13, 20, 23, 0.88)"
            textColor="#f4f6f7"
            bounce={0.22}
            stretch={0.45}
            intro={false}
          />
        </div>
        <div className="header-actions">
          <PortfolioButton
            as="a"
            className="header-contact"
            href="#contact"
            size={compact ? 'sm' : 'md'}
            aria-current={active === 'contact' ? 'location' : undefined}
          >
            联系我
          </PortfolioButton>
        </div>
      </div>
    </header>
  )
}

function Hero() {
  const heroRef = useRef(null)
  const videoRef = useRef(null)
  const userPlayback = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [videoUnavailable, setVideoUnavailable] = useState(false)
  const [clip, setClip] = useState(0)
  const currentScene = scenes.find(({ id }) => id === heroMedia.clips[clip])

  useEffect(() => {
    const video = videoRef.current
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let inView = false

    function syncPlayback() {
      if (inView && (userPlayback.current ?? !motion.matches)) {
        video.play().catch(() => {})
      } else {
        video.pause()
      }
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      syncPlayback()
    }, { threshold: .25 })
    observer.observe(heroRef.current)
    motion.addEventListener('change', syncPlayback)
    return () => {
      observer.disconnect()
      motion.removeEventListener('change', syncPlayback)
    }
  }, [])

  function togglePlayback() {
    const video = videoRef.current
    userPlayback.current = video.paused
    if (video.paused) {
      video.play().catch(() => {})
    } else {
      video.pause()
    }
  }

  return (
    <section className="hero" ref={heroRef} id="home" aria-labelledby="hero-title">
      <div className="hero-scene" aria-hidden="true">
        <img className="hero-poster" src={heroMedia.poster} alt="" fetchPriority="high" />
        <video
          ref={videoRef}
          className="hero-video"
          src={heroMedia.video}
          poster={heroMedia.poster}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) => {
            const index = Math.floor(event.currentTarget.currentTime / heroMedia.clipSeconds)
            setClip(Math.min(index, heroMedia.clips.length - 1))
          }}
          onError={() => setVideoUnavailable(true)}
          hidden={videoUnavailable}
        />
      </div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-inner frame">
        <div className="hero-copy">
          <p className="hero-role">{profile.role}</p>
          <h1 id="hero-title">
            <ScrollFloat scroll={false}>{profile.name}</ScrollFloat>
          </h1>
          <div className="hero-action-slot">
            <PortfolioButton as="a" href="#work" tone="solid" className="hero-action">
              浏览作品
            </PortfolioButton>
          </div>
        </div>
        <div className="hero-footer">
          <a className="hero-credit" href={sceneLink(currentScene.id)}>
            <span>{currentScene.title}</span>
            <span>查看项目</span>
          </a>
          {!videoUnavailable && (
            <button className="video-toggle" type="button" onClick={togglePlayback}>
              <span className="playback-icon" data-playing={playing} aria-hidden="true" />
              {playing ? '暂停背景' : '播放背景'}
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

function HeroTransition() {
  return (
    <div className="portfolio-color-bends" aria-hidden="true">
      <ColorBends
        colors={heroBendColors}
        rotation={88}
        speed={0.22}
        scale={1.8}
        frequency={1}
        warpStrength={1}
        mouseInfluence={1}
        noise={0.14}
        parallax={0.5}
        iterations={1}
        intensity={1.5}
        bandWidth={4.5}
        transparent
      />
    </div>
  )
}

function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="frame">
        <SectionHeading id="about-title" title="ABOUT" label="关于我" />
        <div className="about-inner">
          <img className="portrait" src={profile.portrait} alt="庞晨曦手持相机拍摄" width="84" height="84" loading="lazy" />
          <div className="about-copy">
            <p>{profile.summary}</p>
          </div>
          <ul className="skill-list" aria-label="擅长方向">
            {profile.skills.map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
        </div>
      </div>
    </section>
  )
}

function EmailRow({ email }) {
  const addressRef = useRef(null)
  const [copyState, setCopyState] = useState('')

  useEffect(() => {
    if (!copyState) return
    const timer = window.setTimeout(() => setCopyState(''), 2500)
    return () => window.clearTimeout(timer)
  }, [copyState])

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(email.address)
      setCopyState('已复制')
    } catch {
      const selection = window.getSelection()
      if (selection) {
        const range = document.createRange()
        range.selectNodeContents(addressRef.current)
        selection.removeAllRanges()
        selection.addRange(range)
        if (document.execCommand?.('copy')) {
          selection.removeAllRanges()
          setCopyState('已复制')
          return
        }
      }
      setCopyState('请手动复制')
    }
  }

  return (
    <div className="email-row">
      <div className="email-address">
        <span>{email.label}</span>
        <a ref={addressRef} href={`mailto:${email.address}`}>{email.address}</a>
      </div>
      <button type="button" className="copy-button" onClick={copyAddress} aria-label={`复制 ${email.label} 地址`}>
        <span className="copy-icon" aria-hidden="true" />
        <span>{copyState || '复制'}</span>
      </button>
      <span className="sr-only" role="status">{copyState}</span>
    </div>
  )
}

function Contact() {
  return (
    <footer className="contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-texture" aria-hidden="true">
        <img src={contactBackdrop} alt="" loading="lazy" />
      </div>
      <div className="contact-inner frame">
        <div className="contact-main">
          <SectionHeading id="contact-title" title="CONTACT" label="联系我" />
          <div className="contact-details">
            {profile.emails.map((email) => <EmailRow email={email} key={email.address} />)}
            <SocialLinks />
          </div>
        </div>
        <div className="contact-footer">
          <span>{profile.name} · {profile.role}</span>
          <a href="#home">返回顶部</a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const rootRef = useRef(null)
  usePortfolioMotion(rootRef)

  return (
    <div ref={rootRef}>
      <TargetCursor
        targetSelector="a[href]:not(.skip-link), button:not(:disabled)"
        ignoreSelector="video, .lightbox, .email-address, .about-copy"
        cursorColor="#e3e8eb"
        cursorColorOnTarget="#ffffff"
        spinDuration={4.4}
        hoverDuration={0.22}
        size={27}
        cornerSize={8}
        thickness={1.4}
        padding={5}
        dotSize={3}
        blendMode="normal"
        showLabel={false}
      />
      <a className="skip-link" href="#main-content">跳到正文</a>
      <Header />
      <main id="main-content">
        <Hero />
        <div className="portfolio-content">
          <HeroTransition />
          <div className="portfolio-prism" aria-hidden="true">
            <Prism
              animationType="rotate"
              timeScale={0.1}
              height={3.5}
              baseWidth={5.5}
              scale={5}
              colorFrequency={1}
              colors={prismColors}
              saturation={0.95}
              glow={1.4}
              noise={0.02}
              resolution={0.3}
              hoverStrength={0.9}
              dpr={1}
            />
          </div>
          <Work />
          <PortfolioTransition />
          <Photography />
          <About />
        </div>
      </main>
      <Contact />
    </div>
  )
}
