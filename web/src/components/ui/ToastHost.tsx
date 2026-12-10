import { Box, Flex, Portal, Text } from '@chakra-ui/react'
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useEffect } from 'react'
import { useUiStore, type Toast, type ToastKind } from '@/stores/uiStore'

/** Durée d'affichage : les erreurs restent plus longtemps pour laisser le temps de les lire. */
const DURATION_MS: Record<ToastKind, number> = { ok: 5000, info: 6000, error: 10000 }
const ICONS = { ok: CircleCheck, error: CircleAlert, info: Info }
const TONES: Record<ToastKind, string> = { ok: 'ok', error: 'ko', info: 'primary' }

function ToastItem({ t }: { t: Toast }) {
  const dismiss = useUiStore((s) => s.dismiss)
  const Icon = ICONS[t.kind]
  const tone = TONES[t.kind]
  useEffect(() => {
    const timer = window.setTimeout(() => dismiss(t.id), DURATION_MS[t.kind])
    return () => window.clearTimeout(timer)
  }, [t.id, t.kind, dismiss])
  return (
    <Flex colorPalette={tone} align="center" gap="3.5" w="full" px="5" py="4" cursor="pointer" pointerEvents="auto"
      bg="bg.panel" bgImage="linear-gradient(90deg, color-mix(in srgb, var(--chakra-colors-color-palette-solid) 22%, transparent), transparent 70%)"
      borderWidth="2px" borderColor="colorPalette.solid" borderRadius="l3" boxShadow="0 12px 40px #000d" color="white" fontSize="md" fontWeight="bold"
      animationName="slide-from-top, fade-in" animationDuration="moderate"
      role={t.kind === 'error' ? 'alert' : 'status'} onClick={() => dismiss(t.id)}>
      <Box color="colorPalette.solid"><Icon size={24} /></Box>
      <Text flex="1" minW="0" overflowWrap="anywhere">{t.text}</Text>
      <Box color="fg.muted"><X size={18} aria-label="Fermer" /></Box>
    </Flex>
  )
}

/** Pile de notifications en haut au centre : succès (vert), erreur (rouge), information (accent). Un clic ferme un message. */
export function ToastHost() {
  const toasts = useUiStore((s) => s.toasts)
  return (
    <Portal>
      <Flex position="fixed" top="4" left="50%" transform="translateX(-50%)" zIndex="toast" direction="column" gap="3" w="640px" pointerEvents="none" aria-live="polite">
        {toasts.map((t) => <ToastItem key={t.id} t={t} />)}
      </Flex>
    </Portal>
  )
}
