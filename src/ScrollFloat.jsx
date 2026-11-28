/* ScrollFloat adapted from React Bits. Copyright (c) 2026 David Haz.
 * License: public/licenses/react-bits.txt
 */

import { useRef } from 'react'
import { useScrollFloat } from './motion.js'
import './ScrollFloat.css'

export default function ScrollFloat({ children, className = '', lang, scroll = true }) {
  const textRef = useRef(null)
  useScrollFloat(textRef, children, scroll)

  return (
    <span ref={textRef} className={['scroll-float', className].filter(Boolean).join(' ')} lang={lang}>
      <span className="sr-only">{children}</span>
      <span className="scroll-float-text" aria-hidden="true">
        {children.split(/(\s+)/).map((word, wordIndex) => (
          word.trim() === '' ? word : (
            <span key={wordIndex} className="scroll-float-word">
              {Array.from(word, (character, index) => (
                <span key={index} className="scroll-float-char">{character}</span>
              ))}
            </span>
          )
        ))}
      </span>
    </span>
  )
}
