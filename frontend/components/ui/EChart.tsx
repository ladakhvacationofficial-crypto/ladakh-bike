'use client'
import { useEffect, useRef } from 'react'
import type { ECharts } from 'echarts'

// Thin Apache ECharts wrapper. echarts is imported lazily inside the effect so
// it never runs during SSR.
export default function EChart({
  option,
  height = 260,
  className = '',
}: {
  option: Record<string, unknown> | null | undefined
  height?: number
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  const inst = useRef<ECharts | null>(null)

  useEffect(() => {
    let disposed = false
    let onResize: (() => void) | null = null
    import('echarts').then((echarts) => {
      if (disposed || !ref.current) return
      inst.current = echarts.init(ref.current)
      if (option) inst.current.setOption(option, true)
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
    if (option) inst.current?.setOption?.(option, true)
  }, [option])

  return <div ref={ref} className={className} style={{ width: '100%', height }} />
}
