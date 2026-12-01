import { useEffect, useRef, useState } from 'react'
import { social, toolLogos } from './portfolio.js'

function LogoLoop({ logos }) {
  const containerRef = useRef(null)
  const [visible, setVisible] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting))
    observer.observe(containerRef.current)
    return () => observer.disconnect()
  }, [])

  return (
    <div className="tool-loop" ref={containerRef} data-visible={visible} data-paused={paused}>
      <div className="tool-loop-heading">
        <h3 id="tools-title">创作工具</h3>
        <button
          className="tool-loop-toggle"
          type="button"
          onClick={() => setPaused((value) => !value)}
          aria-label={paused ? '继续滚动工具标识' : '暂停滚动工具标识'}
        >
          <span className="playback-icon" data-playing={!paused} aria-hidden="true" />
        </button>
      </div>
      <div className="tool-loop-window">
        <div className="tool-loop-track">
          {[false, true].map((duplicate) => (
            <ul key={String(duplicate)} className="tool-loop-list" aria-hidden={duplicate || undefined}>
              {logos.map(({ name, src, wordmark, tone }) => (
                <li key={name} className="tool-loop-item" data-wordmark={wordmark || undefined}>
                  <img className="tool-mark" data-tone={tone} src={src} alt="" loading="lazy" decoding="async" />
                  <span className={wordmark ? 'sr-only' : undefined}>{name}</span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  )
}

export function PortfolioTransition() {
  return (
    <section className="portfolio-transition frame" aria-labelledby="tools-title">
      <div className="portfolio-rule" aria-hidden="true" />
      <LogoLoop logos={toolLogos} />
    </section>
  )
}

export function SocialLinks() {
  return (
    <nav className="profile-socials" aria-label="社交平台">
      {social.qrContacts.map(({ id, label, icon, qr, size }) => (
        <div className="qr-contact" key={id} style={{ '--qr-anchor': `--${id}-button` }}>
          <button className="social-link qr-trigger" type="button" popoverTarget={`${id}-contact-code`} aria-label={`${label}二维码`}>
            <img src={icon} alt="" width="19" height="19" loading="lazy" />
            {label}
          </button>
          <div className="contact-code" id={`${id}-contact-code`} popover="auto">
            <img src={qr} alt={`扫一扫，添加我的${label}`} width={size} height={size} loading="lazy" />
          </div>
        </div>
      ))}
      {social.links.map(({ label, icon, href }) => (
        <a className="social-link" key={label} href={href} target="_blank" rel="noopener noreferrer">
          <img src={icon} alt="" width="19" height="19" loading="lazy" />
          {label}
        </a>
      ))}
    </nav>
  )
}
