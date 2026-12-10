import { Grid, Text } from '@chakra-ui/react'
import { Accordion } from '@/components/ui/Accordion'
import { Hint } from '@/components/ui/Text'
import { changedKeys, configRows } from '@/lib/aiConfigView'
import type { AiStatus } from '@/lib/types'
import { useAiStore } from '@/stores/aiStore'

/** Accordéon « Configuration active » : les réglages enregistrés (ceux que le bot applique), ceux modifiés dans le formulaire sans être enregistrés étant signalés avec leur valeur saisie. */
export function AiActiveConfig({ status }: { status: AiStatus }) {
  const draft = useAiStore((s) => s.draft)
  const { config, options } = status
  const pairLabel = (pair: string) => options.pairs.find((p) => p.pair === pair)?.label.replace('/USDC', '') ?? pair
  const changed = draft ? changedKeys(draft, config) : []
  const formRows = draft ? configRows({ ...config, ...draft } as unknown as typeof config, pairLabel) : []
  return (
    <Accordion id="ai-active" title="Configuration active">
      <Grid as="dl" templateColumns="max-content 1fr" gap="1" columnGap="3.5" fontSize="xs">
        {configRows(config, pairLabel).map((r) => {
          const edited = changed.includes(r.key)
          return (
            <Grid key={r.key} display="contents">
              <Text as="dt" color="fg.muted">{r.label}</Text>
              <Text as="dd" overflowWrap="anywhere" color={edited ? 'primary' : undefined}>
                {r.value}
                {edited && <Text as="span" color="fg.muted"> → formulaire : {formRows.find((f) => f.key === r.key)?.value}</Text>}
              </Text>
            </Grid>
          )
        })}
      </Grid>
      {changed.length > 0 && <Hint mt="2">Les valeurs en couleur sont modifiées dans le formulaire mais pas enregistrées : le bot applique encore celles de gauche.</Hint>}
    </Accordion>
  )
}
