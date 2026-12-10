import { Text } from '@chakra-ui/react'
import { LogOut } from 'lucide-react'
import { useState } from 'react'
import { OpenTradeCard } from '@/components/trade/OpenTradeCard'
import { Button } from '@/components/ui/Button'
import { TextInput } from '@/components/ui/Controls'
import { Field } from '@/components/ui/Field'
import { ButtonRow } from '@/components/ui/Text'
import { fm, fmPrice } from '@/lib/format'
import { positionTradeInput } from '@/lib/trade'
import type { ManualPosition } from '@/lib/types'
import { useManualStore } from '@/stores/manualStore'
import { confirmAction } from '@/stores/uiStore'

function EditStops({ p, onDone }: { p: ManualPosition; onDone: () => void }) {
  const adjust = useManualStore((s) => s.adjust)
  const [v, setV] = useState({ sl: String(p.sl), tp: String(p.tp), trail: String(p.trail) })
  const save = async () => {
    if (await adjust(p.id, Number(v.sl || 0), Number(v.tp || 0), Number(v.trail || 0))) onDone()
  }
  const input = (k: keyof typeof v, label: string) => (
    <Field label={label}>
      <TextInput width="80px" type="number" step="any" value={v[k]} onChange={(e) => setV({ ...v, [k]: e.target.value })} />
    </Field>
  )
  return (
    <ButtonRow>
      {input('sl', 'SL %')}
      {input('tp', 'TP %')}
      {input('trail', 'Suiveur %')}
      <Button size="xs" onClick={save}>Valider</Button>
      <Button size="xs" variant="sec" onClick={onDone}>Annuler</Button>
    </ButtonRow>
  )
}

function ManualTrade({ p, feePct, live }: { p: ManualPosition; feePct: number; live: boolean }) {
  const close = useManualStore((s) => s.closePosition)
  const [editing, setEditing] = useState(false)
  const short = p.side === 'short'

  const sell = async (fraction: number) => {
    const what = fraction >= 1 ? 'toute la position' : `${fraction * 100} % de la position`
    const ok = await confirmAction({
      title: `${short ? 'Racheter' : 'Vendre'} ${what} ?`, danger: live, confirmLabel: short ? 'Racheter' : 'Vendre',
      message: `${p.label} ${short ? '(short) ' : ''}sera ${short ? 'rachetée' : 'vendue'} au prix du marché maintenant.${live ? '\nMODE LIVE : ordre réel sur Kraken.' : ''}`,
    })
    if (ok) await close(p.id, fraction, live)
  }

  return (
    <OpenTradeCard
      pair={short ? `${p.label} · SHORT ×${p.leverage}` : p.label}
      input={positionTradeInput(p, feePct)}
      details={[
        ['Ouvert le', p.opened],
        short ? ['Levier', `×${p.leverage}`] : null,
        short ? ['Garantie immobilisée', fm(p.collateral ?? 0)] : null,
        short ? ["Frais d'ouverture", fm(p.open_fees ?? 0)] : null,
        short ? ['Frais de report cumulés', fm(p.rollover)] : null,
        short && p.liq_price != null ? ['Liquidation estimée', fmPrice(p.liq_price, p.entry)] : null,
        ['Stop loss', p.sl > 0 ? `${p.sl} %` : 'aucun'],
        ['Stop suiveur', p.trail > 0 ? `${p.trail} % depuis le ${short ? 'creux' : 'pic'}` : 'aucun'],
        ['Objectif', p.tp > 0 ? `${p.tp} %` : 'aucun'],
        p.exchange_stop != null ? ['Stop chez Kraken', p.exchange_stop ? 'posé ✓' : 'NON POSÉ'] : null,
      ]}
      info={
        <>
          ouvert le {p.opened}{p.trail > 0 && <> · suiveur {p.trail}% depuis le {short ? 'creux' : 'pic'}</>}
          {p.exchange_stop === true && <> · <Text as="span" color="ok">stop posé chez Kraken ✓</Text></>}
          {p.exchange_stop === false && (p.sl > 0 || p.trail > 0) && <> · <Text as="b" color="ko">STOP NON POSÉ chez Kraken</Text></>}
          {short && p.liq_price != null && <> · <Text as="span" color="ko">liquidation ≈ {fmPrice(p.liq_price, p.entry)}</Text> · report {fm(p.rollover)}</>}
        </>
      }
      actions={
        <>
          <Button size="title" variant="sec" onClick={() => setEditing((e) => !e)}>Stops</Button>
          <Button size="title" variant="sec" onClick={() => void sell(0.25)}>25%</Button>
          <Button size="title" variant="sec" onClick={() => void sell(0.5)}>50%</Button>
          <Button size="title" variant="ko" onClick={() => void sell(1)}>
            <LogOut />
            {short ? 'Tout racheter' : 'Tout vendre'}
          </Button>
        </>
      }
    >
      {editing && <EditStops p={p} onDone={() => setEditing(false)} />}
    </OpenTradeCard>
  )
}

/** Un « Trade en cours » par position ouverte à la main, avec vente partielle et réglage des stops. Rien n'est affiché sans position. */
export function ManualOpenTrades({ positions, feePct, live }: { positions: ManualPosition[]; feePct: number; live: boolean }) {
  return (
    <>
      {positions.map((p) => <ManualTrade key={p.id} p={p} feePct={feePct} live={live} />)}
    </>
  )
}
