import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { ScreenSkeleton } from './ScreenSkeleton'

afterEach(cleanup)
describe('ScreenSkeleton', () => {
  it.each(['landing', 'hub', 'screen'] as const)('renders an accessible %s placeholder without interactive elements', variant => {
    render(<ScreenSkeleton variant={variant} />)
    expect(screen.getByRole('status', { name: 'Carregando tela' })).toHaveClass(`screen-skeleton--${variant}`)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('Carregando Galerows…')).not.toBeInTheDocument()
  })
})
