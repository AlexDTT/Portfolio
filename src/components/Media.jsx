import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './Media.css'

// Walkthrough videos, screenshot galleries and the full-screen image viewer.
export function VideoPlayer({ id, title }) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <div className="cv-video cv-video--playing">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    )
  }

  return (
    <div className="cv-video">
      <button
        type="button"
        className="cv-video__poster"
        onClick={() => setPlaying(true)}
        aria-label={`Play ${title}`}
      >
        <img
          src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
          alt=""
          loading="lazy"
          onError={(e) => {
            if (e.currentTarget.dataset.fallback) return
            e.currentTarget.dataset.fallback = '1'
            e.currentTarget.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`
          }}
        />
        <span className="cv-video__badge">Play walkthrough</span>
      </button>
    </div>
  )
}

export function Lightbox({ images, index, onClose, onStep }) {
  const dialogRef = useRef(null)
  const closeRef = useRef(null)
  const image = images[index]

  useEffect(() => {
    closeRef.current?.focus()
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        onStep(1)
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault()
        onStep(-1)
      } else if (event.key === 'Tab') {
        const controls = Array.from(dialogRef.current?.querySelectorAll('button') || [])
        if (controls.length === 0) return
        const first = controls[0]
        const last = controls[controls.length - 1]
        const active = document.activeElement
        if (!controls.includes(active)) {
          event.preventDefault()
          first.focus()
        } else if (event.shiftKey && active === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && active === last) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose, onStep])

  return createPortal(
    <div
      className="cv-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={image.alt}
      onClick={onClose}
    >
      <div className="cv-lightbox__stage" onClick={(event) => event.stopPropagation()}>
        <img className="cv-lightbox__img" src={image.src} alt={image.alt} />
        <div className="cv-lightbox__meta">
          <span className="cv-lightbox__caption">{image.alt}</span>
          <span className="cv-lightbox__count mono">
            {index + 1} / {images.length}
          </span>
        </div>
      </div>

      <button
        type="button"
        className="cv-lightbox__close"
        ref={closeRef}
        onClick={(event) => {
          event.stopPropagation()
          onClose()
        }}
        aria-label="Close image"
      >
        ×
      </button>

      {images.length > 1 && (
        <>
          <button
            type="button"
            className="cv-lightbox__nav cv-lightbox__nav--prev"
            onClick={(event) => {
              event.stopPropagation()
              onStep(-1)
            }}
            aria-label="Previous image"
          >
            ‹
          </button>
          <button
            type="button"
            className="cv-lightbox__nav cv-lightbox__nav--next"
            onClick={(event) => {
              event.stopPropagation()
              onStep(1)
            }}
            aria-label="Next image"
          >
            ›
          </button>
        </>
      )}
    </div>,
    document.body
  )
}

export function Gallery({ gallery }) {
  const images = gallery.images
  const [index, setIndex] = useState(null)
  const triggers = useRef([])
  const lastTrigger = useRef(null)

  const open = useCallback((i) => {
    lastTrigger.current = triggers.current[i] || null
    setIndex(i)
  }, [])

  const close = useCallback(() => {
    setIndex(null)
    lastTrigger.current?.focus()
  }, [])

  const step = useCallback(
    (delta) => {
      setIndex((current) =>
        current === null ? current : (current + delta + images.length) % images.length
      )
    },
    [images.length]
  )

  return (
    <div className="cv-gallery">
      {gallery.heading && <h4 className="cv-gallery__heading">{gallery.heading}</h4>}
      <div
        className="cv-gallery__grid"
        style={{
          '--gallery-cols': gallery.columns || 2,
          '--gallery-ratio': gallery.ratio || '16 / 10',
        }}
      >
        {images.map((img, i) => (
          <figure className="cv-gallery__figure" key={img.src}>
            <button
              type="button"
              className="cv-gallery__zoom"
              ref={(el) => {
                triggers.current[i] = el
              }}
              onClick={() => open(i)}
              aria-label={`View larger: ${img.alt}`}
            >
              <img src={img.src} alt={img.alt} loading="lazy" decoding="async" />
            </button>
          </figure>
        ))}
      </div>

      {index !== null && (
        <Lightbox images={images} index={index} onClose={close} onStep={step} />
      )}
    </div>
  )
}
