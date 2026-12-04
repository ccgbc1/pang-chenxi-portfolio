import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useImageEntrances } from './motion.js'
import SectionHeading from './SectionHeading.jsx'
import { PortfolioButton } from './SpecularButton.jsx'
import { modelAssetOverview, photographs, sceneLink, scenes } from './portfolio.js'

function Lightbox({ images, index, onSelect, onClose }) {
  const dialogRef = useRef(null)
  const pointerStart = useRef(null)
  const suppressClick = useRef(false)
  const image = images[index]

  useEffect(() => {
    if (!dialogRef.current.open) dialogRef.current.showModal()
  }, [])

  function changeImage(nextIndex) {
    if (nextIndex >= 0 && nextIndex < images.length) onSelect(nextIndex)
  }

  function handleKeys(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    changeImage(index + (event.key === 'ArrowLeft' ? -1 : 1))
  }

  function startPointer(event) {
    if (!event.isPrimary || event.button !== 0) return
    suppressClick.current = false
    pointerStart.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function finishPointer(event) {
    const start = pointerStart.current
    if (!start || start.id !== event.pointerId) return
    pointerStart.current = null
    const dx = event.clientX - start.x
    const dy = event.clientY - start.y
    suppressClick.current = Math.hypot(dx, dy) > 12
    if (Math.abs(dx) >= 42 && Math.abs(dx) > Math.abs(dy)) {
      changeImage(index - Math.sign(dx))
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className={image.cropAspect ? 'lightbox lightbox--cropped' : 'lightbox'}
      style={{ '--image-crop-aspect': image.cropAspect }}
      aria-label="大图查看"
      onClose={onClose}
      onKeyDown={handleKeys}
      onPointerDown={startPointer}
      onPointerUp={finishPointer}
      onPointerCancel={() => { pointerStart.current = null }}
      onClick={(event) => {
        if (event.button !== 0) return
        if (!suppressClick.current) dialogRef.current.close()
        suppressClick.current = false
      }}
    >
      <img key={image.full} src={image.full} alt={image.alt} draggable="false" />
    </dialog>
  )
}

function ImageTiles({ images, onSelect, duplicate = false, preload = false }) {
  return images.map((image, index) => (
    <div key={image.thumb} className={image.panorama ? 'image-slot image-slot--panorama' : 'image-slot'}>
      <button
        className="image-tile"
        style={{ '--image-crop-aspect': image.cropAspect }}
        type="button"
        onClick={() => onSelect(index)}
        aria-label={`放大 ${image.alt}`}
        tabIndex={duplicate ? -1 : undefined}
        onMouseDown={duplicate ? (event) => event.preventDefault() : undefined}
      >
        <img
          src={image.thumb}
          alt=""
          loading={preload ? 'eager' : 'lazy'}
          decoding={preload ? 'auto' : 'async'}
        />
      </button>
    </div>
  ))
}

function ImageGrid({ className, label, images, onSelect }) {
  const gridRef = useRef(null)
  useImageEntrances(gridRef, images)

  return (
    <div ref={gridRef} className={className} role="group" aria-label={label}>
      <ImageTiles images={images} onSelect={onSelect} />
    </div>
  )
}

function LoopingStills({ label, images, onSelect, lightboxOpen }) {
  const stripRef = useRef(null)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [keyboardFocused, setKeyboardFocused] = useState(false)
  const [preload, setPreload] = useState(false)
  const playing = !paused && !hovered && !keyboardFocused && !lightboxOpen

  useEffect(() => {
    if (!playing) return

    const strip = stripRef.current
    const firstGroup = strip.firstElementChild
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let visible = false
    let cycleWidth = 0
    let frame = 0
    let offset = 0
    let previousTime = null

    function scroll(time) {
      if (previousTime !== null) {
        const elapsed = Math.min(time - previousTime, 50)
        offset = (offset + elapsed * 40 / 1000) % cycleWidth
        strip.scrollLeft = offset
      }
      previousTime = time
      frame = requestAnimationFrame(scroll)
    }

    function updatePlayback() {
      cancelAnimationFrame(frame)
      if (!visible || reducedMotion.matches || cycleWidth <= strip.clientWidth) return
      setPreload(true)
      offset = strip.scrollLeft
      previousTime = null
      frame = requestAnimationFrame(scroll)
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      updatePlayback()
    })
    const size = new ResizeObserver(([entry]) => {
      // The first group includes the trailing gap, so the second starts at the wrap point.
      cycleWidth = entry.borderBoxSize?.[0]?.inlineSize ?? firstGroup.offsetWidth
      updatePlayback()
    })
    visibility.observe(strip)
    size.observe(firstGroup, { box: 'border-box' })
    reducedMotion.addEventListener('change', updatePlayback)

    return () => {
      cancelAnimationFrame(frame)
      visibility.disconnect()
      size.disconnect()
      reducedMotion.removeEventListener('change', updatePlayback)
    }
  }, [playing])

  return (
    <div className="scene-stills scene-stills--loop" role="group" aria-label={label}>
      <button
        className="scene-stills-toggle"
        type="button"
        aria-controls="scene-stills-strip"
        aria-label={paused ? '继续滚动场景截图' : '暂停滚动场景截图'}
        onClick={() => setPaused((value) => !value)}
      >
        <span className="playback-icon" data-playing={!paused} aria-hidden="true" />
      </button>
      <div
        className="scene-stills-strip"
        id="scene-stills-strip"
        ref={stripRef}
        onPointerEnter={(event) => { if (event.pointerType === 'mouse') setHovered(true) }}
        onPointerLeave={() => setHovered(false)}
        onFocus={(event) => setKeyboardFocused(event.target.matches(':focus-visible'))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setKeyboardFocused(false)
        }}
      >
        <div className="scene-stills-list">
          <ImageTiles images={images} onSelect={onSelect} preload={preload} />
        </div>
        <div className="scene-stills-list" aria-hidden="true">
          <ImageTiles images={images} onSelect={onSelect} duplicate preload={preload} />
        </div>
      </div>
    </div>
  )
}

function ImageCollection({ className, label, images, autoScroll = false }) {
  const [selected, setSelected] = useState(null)

  return (
    <>
      {autoScroll
        ? <LoopingStills label={label} images={images} onSelect={setSelected} lightboxOpen={selected !== null} />
        : <ImageGrid className={className} label={label} images={images} onSelect={setSelected} />}
      {selected !== null && (
        <Lightbox
          images={images}
          index={selected}
          onSelect={setSelected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  )
}

const hlsMimeType = 'application/vnd.apple.mpegurl'

function ScenePlayer({ scene }) {
  const videoRef = useRef(null)
  const [started, setStarted] = useState(false)
  const [failed, setFailed] = useState(false)
  const [streamRequested, setStreamRequested] = useState(false)
  const [streamReady, setStreamReady] = useState(false)
  const preparing = streamRequested && !streamReady

  useEffect(() => {
    if (!__PORTFOLIO_STREAM_FILMS__ || !streamRequested) return

    const video = videoRef.current
    let disposed = false
    let player
    const fail = () => {
      if (!disposed) setFailed(true)
    }

    const startStreamPlayback = () => {
      video.play().catch((error) => {
        if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') fail()
      }).finally(() => {
        if (!disposed) setStreamReady(true)
      })
    }

    const playNativeStream = () => {
      if (disposed) return
      if (!video.canPlayType(hlsMimeType)) {
        fail()
        return
      }
      video.src = scene.video.src
      startStreamPlayback()
    }

    import('hls.js/light').then(({ default: Hls }) => {
      if (disposed) return
      if (!Hls.isSupported()) {
        playNativeStream()
        return
      }

      player = new Hls({ maxBufferLength: 15, maxMaxBufferLength: 30 })
      player.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return
        player.stopLoad()
        fail()
      })
      player.on(Hls.Events.MANIFEST_PARSED, startStreamPlayback)
      player.loadSource(scene.video.src)
      player.attachMedia(video)
    }).catch(() => {
      player?.destroy()
      player = undefined
      playNativeStream()
    })

    return () => {
      disposed = true
      player?.destroy()
    }
  }, [scene.video.src, streamRequested])

  function playScene() {
    const video = videoRef.current
    if (__PORTFOLIO_STREAM_FILMS__ && !video.getAttribute('src')) {
      if (typeof MediaSource !== 'undefined' || !video.canPlayType(hlsMimeType)) {
        setStreamRequested(true)
        return
      }
      video.src = scene.video.src
    }
    video.play().catch((error) => {
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') setFailed(true)
    })
  }

  return (
    <>
      <video
        ref={videoRef}
        className="scene-video"
        src={__PORTFOLIO_STREAM_FILMS__ ? undefined : scene.video.src}
        poster={scene.video.poster}
        controls={!__PORTFOLIO_STREAM_FILMS__ || started}
        playsInline
        preload="none"
        aria-label={`${scene.title} 视频`}
        onPlay={() => setStarted(true)}
        onError={() => setFailed(true)}
      />
      {!started && !failed && !preparing && (
        <PortfolioButton
          className="scene-play"
          type="button"
          onClick={playScene}
          aria-label={`播放 ${scene.title}`}
        >
          <span className="playback-icon" data-playing="false" aria-hidden="true" />
          播放视频
        </PortfolioButton>
      )}
      {preparing && !started && !failed && <p className="scene-error" role="status">正在加载视频…</p>}
      {failed && <p className="scene-error" role="status">视频加载失败</p>}
    </>
  )
}

function SceneDetails({ scene }) {
  return (
    <section className="scene-details" aria-labelledby="scene-title" tabIndex={0}>
      <div className="scene-details-heading">
        <p className="scene-details-label">制作说明</p>
        <h3 id="scene-title" aria-live="polite">{scene.title}</h3>
      </div>
      <dl className="scene-facts">
        <div>
          <dt>创作方式</dt>
          <dd>{scene.creation}</dd>
        </div>
        {scene.productionTime && (
          <div>
            <dt>制作周期</dt>
            <dd>{scene.productionTime}</dd>
          </div>
        )}
      </dl>
      {scene.notes && (
        <dl className="scene-notes">
          {scene.notes.map(({ label, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="scene-video-meta">
        <span>4K</span><span className="sr-only">视频时长</span><span>{scene.video.duration}</span>
      </p>
    </section>
  )
}

function sceneAtLocation() {
  return scenes.findIndex((scene) => window.location.hash === sceneLink(scene.id))
}

function closestSlide(track) {
  return Math.round(track.scrollLeft / Math.max(1, track.clientWidth))
}

export default function Work() {
  const tabsRef = useRef(null)
  const trackRef = useRef(null)
  const drag = useRef(null)
  const suppressClick = useRef(false)
  const [active, setActive] = useState(() => Math.max(0, sceneAtLocation()))
  const scene = scenes[active]

  useLayoutEffect(() => {
    function revealLinkedScene() {
      const index = sceneAtLocation()
      if (index < 0) return
      const track = trackRef.current
      track.scrollLeft = index * track.clientWidth
      setActive(index)
      track.closest('#work').scrollIntoView({ block: 'start', behavior: 'instant' })
    }

    revealLinkedScene()
    window.addEventListener('hashchange', revealLinkedScene)
    return () => window.removeEventListener('hashchange', revealLinkedScene)
  }, [])

  useLayoutEffect(() => {
    const tabs = tabsRef.current
    const { offsetLeft, offsetWidth } = tabs.children[active]
    if (offsetLeft < tabs.scrollLeft || offsetLeft + offsetWidth > tabs.scrollLeft + tabs.clientWidth) {
      tabs.scrollLeft = offsetLeft - (tabs.clientWidth - offsetWidth) / 2
    }
  }, [active])

  function updateScene(index) {
    setActive(index)
    const hash = sceneLink(scenes[index].id)
    if (window.location.hash.startsWith('#work/') && window.location.hash !== hash) {
      window.history.replaceState(window.history.state, '', hash)
    }
  }

  function goToScene(index) {
    const next = Math.min(scenes.length - 1, Math.max(0, index))
    trackRef.current.scrollLeft = next * trackRef.current.clientWidth
    updateScene(next)
  }

  function handleScroll(event) {
    const index = closestSlide(event.currentTarget)
    if (index !== active && scenes[index]) updateScene(index)
  }

  function handleKeys(event) {
    if (event.target !== event.currentTarget) return
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
    event.preventDefault()
    goToScene(active + (event.key === 'ArrowLeft' ? -1 : 1))
  }

  function startDrag(event) {
    suppressClick.current = false
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('button')) return
    if (event.target instanceof HTMLVideoElement && event.target.getBoundingClientRect().bottom - event.clientY < 55) return

    drag.current = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      offset: event.currentTarget.scrollLeft,
      index: active,
      moved: false,
    }
  }

  function moveDrag(event) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    const distance = gesture.x - event.clientX
    const track = event.currentTarget

    if (!gesture.moved) {
      if (Math.abs(distance) < 9 || Math.abs(distance) < Math.abs(gesture.y - event.clientY)) return
      gesture.moved = true
      track.dataset.dragging = 'true'
      track.setPointerCapture(event.pointerId)
    }

    event.preventDefault()
    track.scrollLeft = gesture.offset + distance
  }

  function endDrag(event) {
    const gesture = drag.current
    if (!gesture || gesture.id !== event.pointerId) return
    drag.current = null
    if (!gesture.moved) return

    const track = event.currentTarget
    const distance = gesture.x - event.clientX
    const next = event.type === 'pointerup' && Math.abs(distance) >= 42
      ? gesture.index + Math.sign(distance)
      : closestSlide(track)
    delete track.dataset.dragging
    suppressClick.current = true
    goToScene(next)
  }

  function preventDragClick(event) {
    if (!suppressClick.current) return
    suppressClick.current = false
    event.preventDefault()
    event.stopPropagation()
  }

  return (
    <section className="section work" id="work" aria-labelledby="work-title">
      <div className="frame">
        <SectionHeading id="work-title" title="SCENE WORK" label="场景作品" />
        <div className="scene-tabs" ref={tabsRef} role="group" aria-label="选择场景">
          {scenes.map(({ id, title, images }, index) => (
            <button key={id} type="button" aria-pressed={index === active} onClick={() => goToScene(index)}>
              <img src={images[0].thumb} alt="" loading="lazy" decoding="async" />
              <span>{title}</span>
            </button>
          ))}
        </div>
        <div className="scene-feature">
          <SceneDetails scene={scene} />
          <div className="scene-media">
            <div className="scene-carousel" style={{ '--scene-aspect': scene.video.frameAspect }}>
              <button
                className="scene-arrow scene-arrow--previous"
                type="button"
                aria-label="上一部"
                aria-controls="scene-track"
                disabled={active === 0}
                onClick={() => goToScene(active - 1)}
              >
                <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true">
                  <path fill="currentColor" d="M12.5 2.5 3 8l9.5 5.5z" />
                </svg>
              </button>
              <div
                ref={trackRef}
                className="scene-track"
                id="scene-track"
                role="region"
                aria-label="场景影片横向展映"
                tabIndex={0}
                onScroll={handleScroll}
                onKeyDown={handleKeys}
                onPointerDown={startDrag}
                onPointerMove={moveDrag}
                onPointerUp={endDrag}
                onPointerCancel={endDrag}
                onPointerLeave={() => { if (!drag.current?.moved) drag.current = null }}
                onClickCapture={preventDragClick}
              >
                {scenes.map((entry, index) => (
                  <div className="scene-slide" key={entry.id} inert={active !== index}>
                    <div className="scene-screen">
                      {active === index
                        ? <ScenePlayer scene={entry} />
                        : <img src={entry.images[0].thumb} alt="" loading="lazy" decoding="async" draggable="false" />}
                    </div>
                  </div>
                ))}
              </div>
              <button
                className="scene-arrow scene-arrow--next"
                type="button"
                aria-label="下一部"
                aria-controls="scene-track"
                disabled={active === scenes.length - 1}
                onClick={() => goToScene(active + 1)}
              >
                <svg width="17" height="17" viewBox="0 0 16 16" aria-hidden="true">
                  <path fill="currentColor" d="M3.5 2.5 13 8l-9.5 5.5z" />
                </svg>
              </button>
            </div>
            <ImageCollection
              key={scene.id}
              className="scene-stills"
              label={`${scene.title} 作品截图`}
              images={scene.images}
              autoScroll={scene.id === 'wuxian'}
            />
          </div>
          {scene.planning && (
            <section className="scene-planning" aria-labelledby="scene-planning-title">
              <div>
                <h4 id="scene-planning-title">制作规划</h4>
                <p>{scene.planning.description}</p>
              </div>
              <ImageCollection
                key={scene.id}
                className="scene-planning-preview"
                label={`${scene.title} 制作规划图`}
                images={scene.planning.images}
              />
            </section>
          )}
        </div>
        <section className="asset-section" aria-labelledby="model-assets-title">
          <h3 id="model-assets-title">模型资产</h3>
          <ImageCollection className="asset-image" label="模型资产图片" images={[modelAssetOverview]} />
        </section>
      </div>
    </section>
  )
}

export function Photography() {
  return (
    <section className="section photography" id="photography" aria-labelledby="photo-title">
      <div className="frame">
        <SectionHeading id="photo-title" title="PHOTOGRAPHY" label="摄影作品" />
        <ImageCollection className="photo-grid" label="摄影作品组图" images={photographs} />
      </div>
    </section>
  )
}
