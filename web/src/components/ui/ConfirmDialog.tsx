import { DataList, Dialog, Portal } from '@chakra-ui/react'
import { ShieldAlert, TriangleAlert } from 'lucide-react'
import { useRef } from 'react'
import { useUiStore } from '@/stores/uiStore'
import { EDGE } from '@/theme/styles'
import { Button } from './Button'

/**
 * Boîte de confirmation modale (remplace `window.confirm`) : titre, message, récapitulatif facultatif, « Annuler » / « Confirmer ».
 * Échap ou un clic à côté annule. Pour une action sensible (`danger`), le focus est sur « Annuler » : un Entrée distrait ne valide rien.
 */
export function ConfirmDialog() {
  const dialog = useUiStore((s) => s.dialog)
  const answer = useUiStore((s) => s.answer)
  const focus = useRef<HTMLButtonElement>(null)

  if (!dialog) return null
  const danger = !!dialog.danger
  const Icon = danger ? ShieldAlert : TriangleAlert
  return (
    <Dialog.Root open role="alertdialog" placement="center" initialFocusEl={() => focus.current} onOpenChange={(e) => !e.open && answer(false)}>
      <Portal>
        <Dialog.Backdrop />
        <Dialog.Positioner>
          <Dialog.Content css={EDGE} maxW="480px" {...(danger ? { background: 'bg.panel', borderColor: 'ko' } : {})}>
            <Dialog.Header>
              <Dialog.Title display="flex" alignItems="center" gap="2" fontSize="md" textTransform="uppercase" letterSpacing="0.08em" color={danger ? 'ko' : 'primary'}>
                <Icon size={18} />
                <span>{dialog.title}</span>
              </Dialog.Title>
            </Dialog.Header>
            <Dialog.Body whiteSpace="pre-line" fontSize="sm">
              {dialog.message}
              {dialog.lines && (
                <DataList.Root orientation="horizontal" gap="1" mt="3" p="3" borderWidth="1px" borderStyle="dashed" borderColor="border" borderRadius="l3">
                  {dialog.lines.map(([label, value]) => (
                    <DataList.Item key={label} justifyContent="space-between">
                      <DataList.ItemLabel>{label}</DataList.ItemLabel>
                      <DataList.ItemValue flex="none" fontWeight="bold">{value}</DataList.ItemValue>
                    </DataList.Item>
                  ))}
                </DataList.Root>
              )}
            </Dialog.Body>
            <Dialog.Footer>
              <Button variant="sec" ref={danger ? focus : undefined} onClick={() => answer(false)}>{dialog.cancelLabel ?? 'Annuler'}</Button>
              <Button variant={danger ? 'ko' : 'primary'} ref={danger ? undefined : focus} onClick={() => answer(true)}>{dialog.confirmLabel ?? 'Confirmer'}</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Positioner>
      </Portal>
    </Dialog.Root>
  )
}
