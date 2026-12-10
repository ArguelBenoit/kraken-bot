import { Box, Flex } from '@chakra-ui/react'
import { useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { ToastHost } from '@/components/ui/ToastHost'
import { usePolling } from '@/hooks/usePolling'
import { useActivityStore } from '@/stores/activityStore'
import { useLearnStore } from '@/stores/learnStore'
import { Sidebar } from './Sidebar'

/** Mise en page : barre latérale (menus) + zone de contenu (les cartes de la page). */
export function AppShell() {
  usePolling(useActivityStore((s) => s.refresh), 4000)
  usePolling(useActivityStore((s) => s.loadConnections), 60_000)
  useEffect(() => { void useLearnStore.getState().load() }, [])     // l'avancement du tutoriel s'affiche dans le menu
  return (
    <Flex minH="100vh">
      <Sidebar />
      <Box flex="1 1 0" minW="0" p="4">
        <Outlet />
      </Box>
      <ToastHost />
      <ConfirmDialog />
    </Flex>
  )
}
