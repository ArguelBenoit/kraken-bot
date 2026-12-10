import { Box, Flex, Text } from '@chakra-ui/react'
import { Fragment, type ReactNode } from 'react'
import { Bubble } from '@/components/ui/Tip'
import { useActivityStore } from '@/stores/activityStore'
import { SectionLabel } from './SectionLabel'

const TIPS = {
  Modèles: "Clés des fournisseurs de modèles (Claude, OpenAI, Gemini…). Une seule suffit : celle du fournisseur choisi pour l’Autopilot et pour les propositions de la page Trading. À mettre dans .env, puis relancer le serveur.",
  Ollama: "Modèles locaux (gratuits, sans clé). Actif = le serveur Ollama répond ; dessous, les modèles installés, choisissables dans l’Autopilot et les propositions. Installer un modèle : `ollama pull qwen3:8b`.",
  Kraken: "Clés de l'API Kraken : nécessaires seulement pour le mode LIVE (droits Query Funds + Create Orders, jamais de retrait). Le paper trading n'en a pas besoin.",
} as const

/** Bloc nommé avec son explication au survol. */
function Group({ name, children }: { name: keyof typeof TIPS; children: ReactNode }) {
  return (
    <Bubble content={TIPS[name]} placement="right-end">
      <Flex direction="column" gap="0.5" cursor="help" tabIndex={0} outline="none">
        <Text fontSize="sm" letterSpacing="0.06em" textTransform="uppercase">{name}</Text>
        {children}
      </Flex>
    </Bubble>
  )
}

/** Variable d'environnement (ou serveur) et son état. */
function State({ name, on, yes, no }: { name: string; on: boolean; yes: string; no: string }) {
  return (
    <Flex justify="space-between" gap="2" fontSize="xs" color="fg.muted">
      <span>{name}</span>
      <Text as="span" color={on ? 'ok' : 'ko'} whiteSpace="nowrap">{on ? `● ${yes}` : `○ ${no}`}</Text>
    </Flex>
  )
}

/** Bas du menu : quelles variables d'environnement sont définies (« set ») ou non. Le serveur n'envoie jamais leurs valeurs. */
export function Connections() {
  const c = useActivityStore((s) => s.connections)
  const ollama = c && c !== 'unavailable' ? c.ollama : null
  const groups = c && c !== 'unavailable' ? ([['Modèles', c.models], ['Kraken', c.kraken]] as const) : []
  return (
    <Flex mt="auto" px="6" direction="column" gap="3">
      <SectionLabel>Connexions</SectionLabel>
      {c === 'unavailable' && <Box fontSize="xs" color="ko">Serveur à redémarrer pour voir l’état des connexions.</Box>}
      {groups.map(([name, vars]) => (
        <Fragment key={name}>
          <Group name={name}>
            {vars.map((v) => <State key={v.name} name={v.name} on={v.set} yes="set" no="non" />)}
          </Group>
          {name === 'Modèles' && ollama && (
            <Group name="Ollama">
              <State name="serveur" on={ollama.up} yes="actif" no="éteint" />
              {ollama.models.map((m) => <Text key={m} title={m} truncate fontSize="xs" color="fg.muted" pl="2.5">{m}</Text>)}
              {ollama.up && !ollama.models.length && <Text fontSize="xs" color="fg.muted" pl="2.5">aucun modèle installé</Text>}
            </Group>
          )}
        </Fragment>
      ))}
    </Flex>
  )
}
