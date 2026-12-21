import { Component, lazy, Suspense, type ReactNode } from 'react'

const World = lazy(() => import('./World'))

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

class Boundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() {
    return this.state.failed
      ? <div className="grid h-full place-items-center p-6 text-center text-lg">The 3D room could not start on this device. Switching to text-only mode.</div>
      : this.props.children
  }
}

/** The 3D room. If WebGL is missing or fails, the drill carries on in text-only mode. */
export function GameStage({ reduce, low, onFail }: { reduce: boolean; low: boolean; onFail: () => void }) {
  return (
    <Boundary onFail={onFail}>
      <Suspense fallback={<div className="grid h-full place-items-center text-lg font-semibold" role="status">Setting up the kopitiam…</div>}>
        <World reduce={reduce} low={low} />
      </Suspense>
    </Boundary>
  )
}
