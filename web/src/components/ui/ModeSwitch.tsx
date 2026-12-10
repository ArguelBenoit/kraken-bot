import { Flex, Switch, Text } from '@chakra-ui/react'
import type { Mode } from '@/lib/types'
import { confirmAction } from '@/stores/uiStore'

interface Props {
  mode: Mode
  onChange: (mode: Mode) => void
}

/** Interrupteur PAPER / LIVE. Le passage vers LIVE demande toujours une confirmation. */
export function ModeSwitch({ mode, onChange }: Props) {
  const live = mode === 'live'
  const toggle = async () => {
    const to: Mode = live ? 'paper' : 'live'
    if (to === 'live') {
      const ok = await confirmAction({
        title: 'Passer en mode LIVE ?', danger: true, confirmLabel: 'Passer en LIVE',
        message: "Des ordres réels seront passés sur Kraken avec ton argent. Le mode live n'a jamais été testé avec de l'argent réel : commence par une très petite somme.",
      })
      if (!ok) return
    }
    onChange(to)
  }
  return (
    <Flex align="center" gap="2.5" fontSize="xs" fontWeight="bold" letterSpacing="0.08em">
      <Text color={live ? 'fg.muted' : 'fg'}>PAPER</Text>
      <Switch.Root checked={live} onCheckedChange={() => void toggle()} colorPalette="ko" aria-label="Mode live">
        <Switch.HiddenInput />
        <Switch.Control bgImage={live ? 'none' : 'var(--grad-text)'}><Switch.Thumb bg="white" shadow="none" /></Switch.Control>
      </Switch.Root>
      <Text color={live ? 'ko' : 'fg.muted'}>LIVE</Text>
    </Flex>
  )
}
