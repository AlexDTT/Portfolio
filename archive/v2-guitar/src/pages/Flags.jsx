import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FLAGS, foundFlags, onFlagsChanged, resetFlags } from '../flags.js'
import './Flags.css'

export default function Flags() {
  const [found, setFound] = useState(foundFlags)

  useEffect(() => onFlagsChanged(() => setFound(foundFlags())), [])

  return (
    <>
      <header className="page-head">
        <p className="eyebrow">Off the fretboard</p>
        <h1>Flags</h1>
        <p>
          There are {FLAGS.length} flags hidden around this site. Each one is a small version of a mistake I
          ran into while solving <Link to="/writeups/natas">Natas</Link>. Hand them in at the bottom of any page.
        </p>
        <p className="sub">
          Everything you need is in your browser. Please leave GitHub Pages and everyone else's servers alone.
        </p>
      </header>

      <section className="section">
        <div className="flags-page__head">
          <h2>
            {found.length} of {FLAGS.length} found
          </h2>
          {found.length > 0 && (
            <button type="button" className="flags-page__reset" onClick={resetFlags}>
              forget my progress
            </button>
          )}
        </div>
        <ol className="rows flags-page__list">
          {FLAGS.map((flag, i) => {
            const done = found.includes(flag.id)
            return (
              <li key={flag.id} className={done ? 'is-done' : ''}>
                <div>
                  <p className="row-title">
                    {i + 1}. {flag.title}
                  </p>
                  <p className="row-sub">
                    {flag.hint}
                    {flag.level && (
                      <>
                        {' '}
                        <Link to={`/writeups/natas#${flag.level}`}>Related write-up.</Link>
                      </>
                    )}
                  </p>
                </div>
                <span className="row-meta">{done ? 'found' : 'hidden'}</span>
              </li>
            )
          })}
        </ol>
      </section>
    </>
  )
}
