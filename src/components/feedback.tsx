import type { ReactNode } from 'react'

export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'success' | 'warning'; children: ReactNode }) {
  return <span className="dk-badge" data-tone={tone}>{children}</span>
}

export function Notice({ tone = 'info', children, actions }: {
  tone?: 'info' | 'success' | 'warning' | 'danger'; children: ReactNode; actions?: ReactNode
}) {
  return <div className="dk-notice" data-tone={tone}>
    <p role={tone === 'danger' ? 'alert' : 'status'}>{children}</p>{actions && <div>{actions}</div>}
  </div>
}

export function Skeleton({ label = '加载中', rows = 3, loading, children }: {
  label?: string; rows?: number; loading?: boolean; children?: ReactNode
}) {
  const placeholder = <div className="dk-skeleton" role="status"><span className="dk-sr-only">{label}</span>
    <div aria-hidden="true">{Array.from({ length: rows }, (_, index) => <span key={index} />)}</div></div>

  if (loading === undefined) return placeholder
  return <div className="dk-loading">
    <div aria-hidden={!loading} inert={!loading}>{placeholder}</div>
    <div aria-hidden={loading} inert={loading}>{children}</div>
  </div>
}
