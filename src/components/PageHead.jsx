import { useEffect, useState } from 'react'
import Sprite from './Sprite.jsx'

// Top of each page: a small game label, a sprite, a glitching title and one
// line of text.
export default function PageHead({ sprite, label, title, children }) {
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    const id = window.setTimeout(() => setBooting(false), 900)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <header className="page-head">
      {label && <p className="page-head__label">{label}</p>}
      <div className="page-head__title">
        <Sprite name={sprite} px={3} />
        <h1 className={'glitch' + (booting ? ' is-booting' : '')} data-text={title}>
          {title}
        </h1>
      </div>
      {children && <p>{children}</p>}
    </header>
  )
}
