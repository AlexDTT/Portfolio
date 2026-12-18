import { useState } from 'react'
import './CodeBlock.css'

// A small syntax highlighter for shell code, enough for blog posts: commands,
// flags, variables, strings, comments and keywords. Other languages are shown
// plain, in the same window.
const SHELL = /^(bash|sh|shell|zsh|console)$/
const KEYWORDS = new Set(['for', 'in', 'do', 'done', 'if', 'then', 'elif', 'else', 'fi', 'while', 'until', 'case', 'esac', 'function', 'exec', 'return', 'local', 'export'])
const TOKEN =
  /(#.*$)|("(?:\\.|[^"\\])*"|'[^']*')|(\$\{[^}]*\}|\$\(\(|\$[A-Za-z_]\w*|\$[@#?0-9])|((?:^|(?<=\s))--?[A-Za-z0-9][\w:.-]*)|(&&|\|\||[|;<>]|\[\[|\]\])|([A-Za-z_][\w.-]*)/g

function shellLine(line, key) {
  const out = []
  let last = 0
  let first = true // the first word of a command is the command itself
  for (const m of line.matchAll(TOKEN)) {
    if (m.index > last) out.push(line.slice(last, m.index))
    const [text, comment, string, variable, flag, operator, word] = m
    let kind = null
    if (comment && (m.index === 0 || /\s/.test(line[m.index - 1]))) kind = 'comment'
    else if (string) kind = 'string'
    else if (variable) kind = 'variable'
    else if (flag) kind = 'flag'
    else if (operator) {
      kind = 'operator'
      first = true
    } else if (word && KEYWORDS.has(word)) {
      kind = 'keyword'
      first = word !== 'in'
    } else if (word && first) {
      kind = 'command'
      first = false
    }
    out.push(kind ? <span key={`${key}-${m.index}`} className={`tok-${kind}`}>{text}</span> : text)
    last = m.index + text.length
  }
  if (last < line.length) out.push(line.slice(last))
  return out
}

export default function CodeBlock({ language = '', code }) {
  const [copied, setCopied] = useState(false)
  const text = code.replace(/\n$/, '')
  const shell = SHELL.test(language)
  // one command (maybe split with \ across lines) reads like a terminal prompt
  const prompt = shell && !/^\s*#|\n(?!\s)/m.test(text.replace(/\\\n/g, ''))
  const lines = text.split('\n')

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      // no clipboard access: nothing to do
    }
  }

  return (
    <figure className="codeblock">
      <figcaption className="codeblock__bar">
        <span>{prompt ? 'terminal' : language || 'code'}</span>
        <button type="button" onClick={copy}>
          {copied ? 'copied' : 'copy'}
        </button>
      </figcaption>
      <pre>
        <code>
          {lines.map((line, i) => (
            <span key={i} className="codeblock__line">
              {prompt && i === 0 && <span className="tok-prompt">$ </span>}
              {shell ? shellLine(line, i) : line}
              {'\n'}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  )
}
