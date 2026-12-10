import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FLAGS, foundFlags, onFlagsChanged, submitFlag } from '../flags.js'

// The hand-in box that sits in the footer of every page.
export default function FlagForm() {
  const [found, setFound] = useState(() => foundFlags().length)
  const [value, setValue] = useState('')
  const [message, setMessage] = useState(null)

  useEffect(() => onFlagsChanged(() => setFound(foundFlags().length)), [])

  async function check(event) {
    event.preventDefault()
    if (!value.trim()) return
    const flag = await submitFlag(value)
    if (flag) {
      setMessage({ ok: true, text: `Correct: "${flag.title}".` })
      setValue('')
    } else {
      setMessage({ ok: false, text: "Not one of mine. Flags look like AT{...}." })
    }
  }

  return (
    <section className="flags" aria-labelledby="flags-title">
      <div className="flags__text">
        <h2 id="flags-title">
          {found === FLAGS.length ? 'You found every flag' : `${FLAGS.length} flags are hidden on this site`}
        </h2>
        <p className="sub">
          The notes in brackets are hints. You've found {found} of {FLAGS.length}.{' '}
          <Link to="/flags">More hints</Link>
        </p>
      </div>
      <form className="flags__form" onSubmit={check}>
        <label htmlFor="flag-input" className="sr-only">
          Flag
        </label>
        <input
          id="flag-input"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="AT{...}"
          autoComplete="off"
          spellCheck="false"
        />
        <button type="submit" className="btn">
          Hand it in
        </button>
        {message && (
          <p className={'flags__msg' + (message.ok ? ' flags__msg--ok' : '')} role="status">
            {message.text}
          </p>
        )}
      </form>
    </section>
  )
}
