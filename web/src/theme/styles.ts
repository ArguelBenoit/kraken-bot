/** Styles partagés que les propriétés Chakra n'expriment pas seules. */
import type { SystemStyleObject } from '@chakra-ui/react'

/** Texte en dégradé primaire → secondaire. */
export const GRAD_TEXT: SystemStyleObject = { backgroundImage: 'var(--grad-text)', backgroundClip: 'text', color: 'transparent' }

/** Fond opaque et bordure en dégradé d'1 px, arrondie (fenêtres et infobulles). */
export const EDGE: SystemStyleObject = {
  background: 'linear-gradient(var(--chakra-colors-bg-panel), var(--chakra-colors-bg-panel)) padding-box, var(--grad-text) border-box',
  border: '1px solid transparent',
  borderRadius: 'l3',
  color: 'fg',
}

/** Verre dépoli des blocs. */
export const GLASS: SystemStyleObject = {
  bg: 'bg.card',
  backdropFilter: 'blur(18px) saturate(140%)',
  borderWidth: '1px',
  borderColor: 'border',
  borderRadius: 'l3',
  boxShadow: '0 3px 10px rgba(0,0,0,0.55), 0 14px 40px rgba(0,0,0,0.65)',
}
