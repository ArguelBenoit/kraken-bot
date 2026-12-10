import { Ban, ChevronLeft, ChevronRight, Target, Zap } from 'lucide-react'
import type { ReactNode } from 'react'
import { Box, Flex, Text } from '@chakra-ui/react'
import { Card } from '@/components/ui/Card'
import { Tip } from '@/components/ui/Tip'
import { fm, fmPrice, gainColor, signed } from '@/lib/format'
import { computeOpenTrade, type OpenTradeInput, type OpenTradeView } from '@/lib/trade'
import { Gauge } from './Gauge'
import { TradeDetails, type DetailRow } from './TradeDetails'

const LONG_TIPS = {
  stop: "Prix de déclenchement du stop (le plus haut entre le stop loss et le stop suiveur) et sa distance par rapport à l'achat. Si le prix l'atteint, la position est vendue.",
  entry: "Prix auquel tu as acheté. Au-dessus, le trade gagne ; en dessous, il perd.",
  exit: "Objectif (take profit) : la position est vendue s'il est atteint. Sans objectif, c'est le plus haut atteint depuis l'achat (pic), que le stop suiveur utilise comme repère.",
} as const

/** Infobulles d'un short : tout est inversé (gain quand le prix baisse) et la position peut être liquidée. */
const SHORT_TIPS = {
  stop: "Prix de déclenchement du stop (le plus bas entre le stop loss et le stop suiveur) et sa distance par rapport à la vente. Si le prix MONTE jusque-là, la position est rachetée pour limiter la perte.",
  entry: "Prix auquel tu as vendu à découvert. En dessous, le trade gagne ; au-dessus, il perd.",
  exit: "Objectif (take profit) : la position est rachetée s'il est atteint. Sans objectif, c'est le plus bas atteint depuis la vente (creux), que le stop suiveur utilise comme repère.",
} as const

function Body({ v, info, quote }: { v: OpenTradeView; info?: ReactNode; quote: string }) {
  const short = v.side === 'short'
  const TIPS = short ? SHORT_TIPS : LONG_TIPS
  const pr = (x: number) => fmPrice(x, v.entry).replace(/\s/g, '')         // même précision partout, selon le prix d'achat ; sans séparateur de milliers (carte compacte)
  const gain = (x: number) => <Text as="b" color={gainColor(x)}>{signed(x)}{quote}</Text>        // gain ou perte en monnaie de la paire
  return (
    <>
      <Gauge v={v} price={<>{pr(v.px)} · {gain(v.netGain)}</>} entry={<>{short ? 'vente' : 'achat'} {pr(v.entry)} · {fm(v.cost)}{quote}</>} entryTip={TIPS.entry} />
      <Flex justify="space-between" gap="2" mt="0.5" fontSize="xs">
        {v.stopPrice != null && v.stopChg != null ? (
          <Flex as="span" align="center" color="ko"><ChevronLeft size={13} />STOP {signed(v.stopChg)}% · {pr(v.stopPrice)} · {gain(v.stopGain ?? 0)}<Tip text={TIPS.stop} /></Flex>
        ) : (
          <Flex as="span" align="center" color="ko"><ChevronLeft size={13} />aucun stop<Tip text={TIPS.stop} /></Flex>
        )}
        {v.tpPrice != null && v.tpChg != null ? (
          <Flex as="span" align="center" color="ok">{short ? 'RACHAT' : 'VENTE'} {signed(v.tpChg)}% · {pr(v.tpPrice)} · {gain(v.exitGain)}<Tip text={TIPS.exit} right /><ChevronRight size={13} /></Flex>
        ) : (
          <Flex as="span" align="center" color="ok">{short ? 'creux' : 'pic'} {signed(v.peakPct)}% · {pr(v.peak)} · {gain(v.exitGain)}<Tip text={TIPS.exit} right /><ChevronRight size={13} /></Flex>
        )}
      </Flex>
      {v.zone && (
        <Flex align="center" gap="1.5" mt="1.5" color="primary" fontSize="xs">
          {v.zone.icon === 'ban' ? <Ban size={13} /> : <Target size={13} />}
          {v.zone.text}
        </Flex>
      )}
      {info && <Box mt="1" color="fg.muted" fontSize="xs" css={{ '& b': { color: 'fg' } }}>{info}</Box>}
    </>
  )
}

const SEP: DetailRow = ['-', null]

/** Toutes les valeurs calculées d'une position, pour l'infobulle de détail. */
function detailRows(v: OpenTradeView, extra: DetailRow[]): DetailRow[] {
  const short = v.side === 'short'
  const pr = (x: number) => fmPrice(x, v.entry)
  return [
    ['Sens', short ? 'SHORT (vente à découvert)' : 'LONG (achat)'],
    ['Quantité', v.qty],
    [short ? 'Prix de vente (entrée)' : "Prix d'achat (entrée)", pr(v.entry)],
    ['Prix actuel', pr(v.px)],
    ['Variation', <Text as="span" color={gainColor(v.chg)}>{signed(v.chg)} %</Text>],
    SEP,
    [short ? 'Valeur de vente' : "Valeur d'achat", fm(v.cost)],
    [short ? 'Valeur de rachat' : 'Valeur actuelle', fm(v.value)],
    ['Gain brut', <Text as="span" color={gainColor(v.grossGain)}>{signed(v.grossGain)}</Text>],
    ['Gain net estimé', <Text as="span" color={gainColor(v.netGain)}>{signed(v.netGain)}</Text>],
    SEP,
    ['Stop', v.stopPrice != null && v.stopChg != null ? `${pr(v.stopPrice)} (${signed(v.stopChg)} %)` : 'aucun'],
    ['Objectif', v.tpPrice != null && v.tpChg != null ? `${pr(v.tpPrice)} (${signed(v.tpChg)} %)` : 'aucun'],
    [short ? 'Creux atteint' : 'Pic atteint', `${pr(v.peak)} (${signed(v.peakPct)} %)`],
    ...(extra.length ? [SEP, ...extra] : []),
  ]
}

interface Props {
  /** Libellé de la paire (ex. « ETH/USDC »). */
  pair: string
  input: OpenTradeInput | null
  /** Boutons dans le titre de la carte (liquider, fermer…). */
  actions?: ReactNode
  /** Ligne de contexte sous la jauge (règle de sortie, stratégie, raison d'entrée…). */
  info?: ReactNode
  /** Lignes ajoutées à l'infobulle de détail (levier, frais, date d'ouverture…). */
  details?: DetailRow[]
  /** Contenu supplémentaire en bas de carte (édition des stops…). */
  children?: ReactNode
}

/**
 * « Trade en cours », version compacte : la paire en titre, le % gagné / perdu en bout de titre (à gauche des boutons), puis le détail et la jauge stop → objectif.
 * Commune au Bot IA et au Trading manuel : chaque page fournit une position et ses actions.
 * Verte ou rouge selon que le prix est au-dessus ou sous l'entrée.
 */
export function OpenTradeCard({ pair, input, actions, info, details = [], children }: Props) {
  const v = input ? computeOpenTrade(input) : null
  const quote = pair.split(' ')[0].split('/')[1] ?? ''           // monnaie de la paire (« ETH/USDC » → USDC)
  const tone = v?.tone === 'up' ? 'ok' : v?.tone === 'dn' ? 'ko' : 'primary'
  return (
    <Card
      id={`trade-${pair}`} title={pair} icon={Zap}
      rootProps={{ borderWidth: '2px', borderColor: tone, bgImage: `linear-gradient(180deg, color-mix(in srgb, var(--chakra-colors-${tone === 'primary' ? 'primary-500' : tone}) 14%, transparent), transparent 90px)`, boxShadow: `0 0 16px color-mix(in srgb, var(--chakra-colors-${tone === 'primary' ? 'primary-500' : tone}) 26%, transparent)` }}
      actions={<>{v && <Text as="b" fontSize="xl" lineHeight="1" mr="1.5" color={gainColor(v.chg)}>{signed(v.chg)}%</Text>}{actions}{v && <TradeDetails rows={detailRows(v, details)} />}</>}
    >
      {v ? <Body v={v} info={info} quote={quote} /> : <div>Prix indisponible pour {pair}</div>}
      {children}
    </Card>
  )
}
