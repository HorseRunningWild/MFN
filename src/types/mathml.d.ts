import type { HTMLAttributes } from 'react'

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      math: HTMLAttributes<MathMLElement>
      mfrac: HTMLAttributes<MathMLElement>
      mrow: HTMLAttributes<MathMLElement>
      msub: HTMLAttributes<MathMLElement>
      mo: HTMLAttributes<MathMLElement>
      mi: HTMLAttributes<MathMLElement>
      mn: HTMLAttributes<MathMLElement>
    }
  }
}
