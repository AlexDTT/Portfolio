import { useState } from 'react'
import Decrypt from './Decrypt.jsx'
import { profile } from '../data.js'

const rot13 = (s) =>
  s.replace(/[a-z]/gi, (c) => {
    const base = c <= 'Z' ? 65 : 97
    return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base)
  })

// The email address starts out ROT13-encoded and decrypts when clicked.
export default function EmailReveal() {
  const [open, setOpen] = useState(false)
  const encoded = rot13(profile.email)

  if (!open) {
    return (
      <button
        type="button"
        className="email-reveal typed"
        onClick={() => setOpen(true)}
        title="ROT13. Click to decrypt."
      >
        {encoded} <span className="muted">(decrypt)</span>
      </button>
    )
  }

  return (
    <a className="typed" href={`mailto:${profile.email}`}>
      <Decrypt text={profile.email} from={encoded} duration={700} />
    </a>
  )
}
