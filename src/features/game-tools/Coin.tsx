import { useTranslation } from 'react-i18next'
import { z } from 'zod'
import { Button } from '../../components/ui/Button'
import { Frame } from './Ui'
import { toolStore } from './store'
import { flip } from './rules'
import { useDraw } from './feedback'
const store = toolStore('moeda', z.object({ side: z.enum(['heads', 'tails']).nullable() }), { side: null })
export default function Coin() {
  const { t } = useTranslation('kit'),
    state = store.useTool(),
    { busy, draw } = useDraw()
  return (
    <Frame state={state}>
      <div className="result">
        <div className={'coin' + (busy ? ' rolling' : '')} aria-live="polite">
          {state.data.side ? t(state.data.side) : '?'}
        </div>
      </div>
      <Button size="lg" disabled={busy} onClick={() => draw(() => void state.patch({ side: flip() }))}>
        {t('flip')}
      </Button>
    </Frame>
  )
}
