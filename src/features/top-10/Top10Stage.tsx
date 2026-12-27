import { Capacitor } from '@capacitor/core'
import type { PropsWithChildren } from 'react'
import './top10.css'

export function Top10Stage({ children }: PropsWithChildren) {
  return (
    <div className="ten" data-platform={Capacitor.getPlatform()}>
      {children}
    </div>
  )
}
