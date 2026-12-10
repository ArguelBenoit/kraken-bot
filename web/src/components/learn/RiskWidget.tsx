import { Box, Flex, Slider, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { Summary } from '@/components/ui/Summary'
import { Hint } from '@/components/ui/Text'
import { fm } from '@/lib/format'
import { riskPlan } from '@/lib/learn/risk'

/** Calculette interactive : quel montant engager pour ne risquer que X % de son capital. */
export function RiskWidget() {
  const [v, setV] = useState({ capital: 1000, riskPct: 1, slPct: 3, tpPct: 6 })
  const p = riskPlan(v)
  const row = (k: keyof typeof v, label: string, min: number, max: number, step: number, unit: string) => (
    <Flex align="center" justify="space-between" gap="2" my="2">
      <Text as="span" color="fg.muted">{label}</Text>
      <Flex align="center" gap="3">
        <Slider.Root size="sm" width="180px" colorPalette="primary" min={min} max={max} step={step} value={[v[k]]} aria-label={[label]}
          onValueChange={(e) => setV({ ...v, [k]: e.value[0] })}>
          <Slider.Control>
            <Slider.Track><Slider.Range /></Slider.Track>
            <Slider.Thumbs />
          </Slider.Control>
        </Slider.Root>
        <Text as="b" w="80px" textAlign="right">{v[k]} {unit}</Text>
      </Flex>
    </Flex>
  )
  return (
    <Box borderWidth="1px" borderColor="border" borderRadius="l3" p="3" my="3.5" fontSize="sm">
      <Hint>Calculette : bouge les curseurs et regarde ce que ça change.</Hint>
      {row('capital', 'Ton capital', 100, 10000, 100, '€')}
      {row('riskPct', 'Risque max sur ce trade', 0.5, 5, 0.5, '%')}
      {row('slPct', 'Stop loss', 1, 10, 0.5, '%')}
      {row('tpPct', 'Objectif (take profit)', 1, 20, 0.5, '%')}
      <Summary>
        <span>Perte maximale acceptée</span><Text as="b" color="ko">−{fm(p.riskAmount, 2)} €</Text>
        <span>Montant à engager dans le trade</span><b>{fm(p.size, 0)} €{p.capped && ' (plafonné au capital)'}</b>
        <span>Gain si l&apos;objectif est atteint</span><Text as="b" color="ok">+{fm(p.gain, 2)} €</Text>
        <span>Ratio gain / risque</span><b>{fm(p.ratio, 1)} pour 1</b>
        <span>Part de trades gagnants nécessaire pour ne pas perdre</span><b>{p.breakEvenWin == null ? '–' : `${fm(p.breakEvenWin * 100, 0)} %`}</b>
      </Summary>
      <Hint>Plus le ratio est élevé, moins tu as besoin d&apos;avoir raison souvent. (Hors frais, qui réduisent un peu ces chiffres.)</Hint>
    </Box>
  )
}
