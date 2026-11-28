import { useState } from 'react'
import { Disclosure, GlassSurface, Panel, RangeField, Tabs } from '../src'

export function TypeSample() {
  const [size, setSize] = useState(22)
  const [tracking, setTracking] = useState(1)

  return (
    <Panel title="排版试用">
      <div className="catalog-type-layout">
        <div className="catalog-type-controls">
          <Tabs label="排版属性" defaultValue="size" items={[
            { value: 'size', label: '字号', content: <RangeField label="预览字号" unit="px"
              min={16} max={32} value={size} onValueChange={setSize} /> },
            { value: 'tracking', label: '字距', content: <RangeField label="预览字距" unit="px"
              min={0} max={6} step={0.5} value={tracking} onValueChange={setTracking} /> },
          ]} />
          <Disclosure label="查看排版参数">
            <dl className="catalog-details">
              <div><dt>字号</dt><dd>{size} px</dd></div>
              <div><dt>字距</dt><dd>{tracking} px</dd></div>
            </dl>
          </Disclosure>
        </div>
        <div className="catalog-type-stage">
          <GlassSurface className="catalog-type-paper">
            <small>纸灯样张</small>
            <p style={{ fontSize: size, letterSpacing: tracking }}>给桌角折一盏灯。</p>
          </GlassSurface>
        </div>
      </div>
    </Panel>
  )
}
