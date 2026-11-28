import { useId, type ReactNode } from 'react'

export function Panel({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  const id = useId()
  return <section className="dk-section" aria-labelledby={id}>
    <div className="dk-section-heading"><h2 id={id}>{title}</h2>{action}</div>
    <div className="dk-panel">{children}</div>
  </section>
}

export function SettingRow({ title, description, children }: { title: ReactNode; description?: ReactNode; children: ReactNode }) {
  return <div className="dk-row"><div className="dk-row-text"><div>{title}</div>{description && <div className="dk-muted">{description}</div>}</div>
    <div className="dk-row-action">{children}</div></div>
}
