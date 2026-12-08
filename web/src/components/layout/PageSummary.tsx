import type { ReactNode } from 'react'
import { Tip } from '@/components/ui/Tip'
import css from './PageSummary.module.css'

/** Bloc des indicateurs de la page, en tête de la colonne de gauche : un indicateur par ligne. */
export function PageSummary({ children }: { children: ReactNode }) {
  return <section className={`card ${css.summary}`}>{children}</section>
}

interface KpiProps {
  label: string
  tip?: string
  hidden?: boolean
  /** Sans libellé : seulement la valeur (ou le contrôle) suivie de sa pastille d'aide. */
  bare?: boolean
  children: ReactNode
}

/** Deux indicateurs sur la même ligne : le premier à gauche, le second en bout de ligne. */
export function KpiRow({ children }: { children: ReactNode }) {
  return <div className={css.row}>{children}</div>
}

/** Un indicateur du bloc : libellé + infobulle à gauche et valeur à droite, ou (`bare`) seulement la valeur et son aide. */
export function Kpi({ label, tip, hidden, bare, children }: KpiProps) {
  if (hidden) return null
  if (bare)
    return (
      <div className={`${css.kpi} ${css.bare}`} role="group" aria-label={label}>
        {children}
        <Tip text={tip} />
      </div>
    )
  return (
    <div className={css.kpi}>
      <small>
        {label}
        <Tip text={tip} />
      </small>
      {children}
    </div>
  )
}
