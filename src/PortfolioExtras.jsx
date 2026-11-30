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
      <button className="social-link wechat-trigger" type="button" popoverTarget="wechat-contact-code" aria-label="微信二维码">
        <img src={social.wechat.icon} alt="" width="19" height="19" loading="lazy" />
        微信
      </button>
      <div className="wechat-code" id="wechat-contact-code" popover="auto">
        <img src={social.wechat.qr} alt="扫一扫，添加我的微信" width="764" height="764" loading="lazy" />
      </div>
      {social.links.map(({ label, icon, href }) => (
        <a className="social-link" key={label} href={href} target="_blank" rel="noopener noreferrer">
          <img src={icon} alt="" width="19" height="19" loading="lazy" />
          {label}
        </a>
      ))}
    </nav>
  )
}
