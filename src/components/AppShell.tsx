import type { ReactNode } from 'react'
import { AudioControls } from './AudioControls'

type Props = {
  children: ReactNode
  showBack?: boolean
  onBack?: () => void
  subtitle?: string
}

export function AppShell({ children, showBack, onBack, subtitle }: Props) {
  return (
    <div className="app-shell">
      <header className="app-header">
        {showBack && onBack ? (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onBack}>
            ← Back
          </button>
        ) : null}
        <div className="app-header__brand">
          <h1 className="app-header__title">Arcade</h1>
          {subtitle ? <p className="app-header__subtitle">{subtitle}</p> : null}
        </div>
        <div className="app-header__actions">
          <AudioControls />
        </div>
      </header>
      <main className="app-main">{children}</main>
    </div>
  )
}