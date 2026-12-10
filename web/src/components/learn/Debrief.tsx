import { Badge, Box, Grid, Table, Text } from '@chakra-ui/react'
import { Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { DataTable } from '@/components/ui/DataTable'
import { ButtonRow } from '@/components/ui/Text'
import { fm, gainColor, sideColor, signed } from '@/lib/format'
import type { Sim, Summary } from '@/lib/learn/sim'
import { Prose } from './parts'

interface Props {
  sim: Sim
  summary: Summary
  /** Exercice d'une épreuve (méthode) : on commente aussi le respect du signal. */
  isTrial: boolean
  validated: boolean
  revealed: boolean
  onReveal: () => void
  onAgain: () => void
}

/** Bilan de fin d'exercice : résultat comparé au buy & hold, respect de la méthode, détail des trades. */
export function Debrief({ sim, summary, isTrial, validated, revealed, onReveal, onAgain }: Props) {
  const beat = summary.resultPct > summary.buyHoldPct
  const stopped = sim.trades.some((t) => t.why.startsWith('stop loss'))
  const stats = [
    { label: 'Ton résultat', value: `${signed(summary.resultPct)} %`, tone: gainColor(summary.resultPct) },
    { label: 'Buy & hold', value: `${signed(summary.buyHoldPct)} %`, tone: gainColor(summary.buyHoldPct) },
    { label: 'Trades gagnants', value: `${summary.wins} / ${summary.sells}`, tone: undefined },
  ]
  return (
    <Box mt="4">
      <Card title="Bilan de l'exercice" icon={Check}>
        {isTrial && validated && <Badge variant="outline" colorPalette="ok" size="md">✔ ÉPREUVE VALIDÉE</Badge>}
        <Grid templateColumns="repeat(3, 1fr)" gap="2.5" my="2.5">
          {stats.map((s) => (
            <Box key={s.label} borderWidth="1px" borderColor="border" borderRadius="l3" p="2.5" textAlign="center">
              <Text fontSize="2xs" color="fg.muted" textTransform="uppercase" letterSpacing="0.08em">{s.label}</Text>
              <Text as="b" fontSize="2xl" color={s.tone}>{s.value}</Text>
            </Box>
          ))}
        </Grid>
        <Prose>
          <ul>
            <li>
              {beat
                ? 'Bravo : tu as fait mieux que si tu avais simplement acheté au début et attendu.'
                : "Le simple fait d'acheter au début et d'attendre aurait fait aussi bien ou mieux. C'est fréquent et c'est une vraie leçon : une méthode n'a d'intérêt que si elle fait mieux que « ne rien faire », ou si elle t'évite de grosses baisses."}
            </li>
            {summary.buys === 0 && <li>Tu n&apos;as passé aucun trade. Parfois c&apos;est sage, mais pour t&apos;entraîner il faut un trade complet : recommence.</li>}
            {summary.buys > 0 && isTrial && (
              <li>
                {summary.followed} achat(s) sur {summary.buys} suivaient le signal de la méthode.
                {summary.followed < summary.buys && " Acheter sans signal, c'est parier : la méthode n'y est plus pour rien."}
              </li>
            )}
            {stopped && <li>Ton stop loss s&apos;est déclenché : c&apos;est son rôle. Il a limité la perte au lieu de la laisser grossir.</li>}
            {isTrial && !validated && <li>L&apos;épreuve n&apos;est pas encore validée : regarde ta liste de validation (quiz de la leçon + un trade acheté sur signal, avec stop loss, puis clôturé).</li>}
          </ul>
        </Prose>
        {sim.trades.length > 0 && (
          <DataTable head={['Bougie', '', 'Prix', 'Gain / perte', 'Raison', ...(isTrial ? ['Suivait le signal ?'] : [])].map((h, i) => <Table.ColumnHeader key={i}>{h}</Table.ColumnHeader>)}>
            {sim.trades.map((t, i) => (
              <Table.Row key={i}>
                <Table.Cell>{t.index - sim.start}</Table.Cell>
                <Table.Cell color={sideColor(t.side)}>{t.side === 'BUY' ? 'ACHAT' : 'VENTE'}</Table.Cell>
                <Table.Cell>{fm(t.price, 2)}</Table.Cell>
                <Table.Cell color={t.pnl != null ? gainColor(t.pnl) : undefined}>{t.pnl != null && `${signed(t.pnl)} €`}</Table.Cell>
                <Table.Cell color="fg.muted">{t.why}{t.side === 'BUY' && t.withStop === false ? ' · sans stop' : ''}</Table.Cell>
                {isTrial && <Table.Cell>{t.side === 'BUY' ? (t.followedSignal ? '✔ oui' : '✘ non') : ''}</Table.Cell>}
              </Table.Row>
            ))}
          </DataTable>
        )}
        <ButtonRow>
          <Button onClick={onAgain}>Rejouer un autre moment</Button>
          {!revealed && <Button variant="sec" onClick={onReveal}>Voir ce qui s&apos;est passé ensuite</Button>}
        </ButtonRow>
      </Card>
    </Box>
  )
}
