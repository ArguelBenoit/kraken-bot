import { Box, Flex, Text } from '@chakra-ui/react'
import { Button } from '@/components/ui/Button'
import { fmPrice } from '@/lib/format'
import type { TradeProposal } from '@/lib/types'

/** Une proposition du modèle : ses niveaux, sa justification et le bouton qui pré-remplit le ticket (rien n'est envoyé). */
export function Proposal({ p, onUse }: { p: TradeProposal; onUse: (p: TradeProposal) => void }) {
  return (
    <Box borderWidth="1px" borderLeftWidth="3px" borderColor="border" borderLeftColor="primary" borderRadius="l3" px="2.5" py="2" mt="2.5">
      <Flex justify="space-between" align="baseline" gap="2">
        <Text as="span" fontWeight="bold">
          {p.label}{p.side === 'short' && <Text as="b" color="ko"> SHORT ×{p.leverage}</Text>} · {p.title}
        </Text>
        <Text as="span" fontSize="2xs" color="fg.muted" whiteSpace="nowrap">confiance {Math.round(p.confidence * 100)} %</Text>
      </Flex>
      <Flex wrap="wrap" columnGap="3.5" rowGap="1" my="1.5" fontSize="xs">
        <span>{p.type === 'limit'
          ? `Limite ${p.side === 'short' ? '≥' : '≤'} ${fmPrice(p.limit_price ?? p.price)} (${p.side === 'short' ? '+' : '−'}${p.limit_discount_pct} %)`
          : `Marché ≈ ${fmPrice(p.price)}`}</span>
        <Text as="span" color="ko">SL {p.side === 'short' ? '+' : '−'}{p.sl_pct} %</Text>
        {p.tp_pct > 0 && <Text as="span" color="ok">TP {p.side === 'short' ? '−' : '+'}{p.tp_pct} %</Text>}
        {p.trail_pct > 0 && <Text as="span" color="primary">suiveur {p.trail_pct} %</Text>}
        {p.ratio != null && <Text as="span" color="fg.muted">gain/risque {p.ratio} : 1</Text>}
        {p.liq_price != null && <Text as="span" color="fg.muted">liquidation ≈ {fmPrice(p.liq_price, p.price)}</Text>}
      </Flex>
      <Text fontSize="xs" color="fg.muted" lineHeight="1.5" mt="1.5" mb="2">{p.rationale}</Text>
      <Button size="xs" onClick={() => onUse(p)}>Pré-remplir le ticket</Button>
    </Box>
  )
}
