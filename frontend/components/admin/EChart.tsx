'use client'
import { useEffect, useRef } from 'react'

// Thin Apache ECharts wrapper. echarts is imported lazily inside the effect so
// it never runs during SSR.
export default function EChart({ option, height = 260 }: { option: any; height?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inst = useRef<any>(null)

  useEffect(() => {
    let disposed = false
    let onResize: (() => void) | null = null
    import('echarts').then((echarts) => {
      if (disposed || !ref.current) return
      inst.current = echarts.init(ref.current)
      inst.current.setOption(option, true)
      onResize = () => inst.current?.resize()
      window.addEventListener('resize', onResize)
    })
    return () => {
      disposed = true
      if (onResize) window.removeEventListener('resize', onResize)
      inst.current?.dispose?.()
      inst.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    inst.current?.setOption?.(option, true)
  }, [option])

  return <div ref={ref} style={{ width: '100%', height }} />
}
