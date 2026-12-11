import {
  useEffect,
  useEffectEvent,
  useState,
  type FC,
  type PropsWithChildren,
} from 'react'
import { MenuContext } from '@/components'

export type MenuProviderProps = PropsWithChildren<{
  ids: string[]
}>

export const MenuProvider: FC<MenuProviderProps> = ({ children, ids }) => {
  const initialState = ids.reduce(
    (state, id) => ({
      ...state,
      [id]: false,
    }),
    {},
  )
  const [registry, updateRegistry] =
    useState<Record<string, boolean>>(initialState)

  const isOpen = (id: string) => registry[id]
  const open = (id: string) => {
    updateRegistry({
      ...initialState,
      [id]: true,
    })
  }
  const close = (id: string) => {
    updateRegistry((_registry) => ({ ..._registry, [id]: false }))
  }
  const closeAll = () => updateRegistry(initialState)
  const toggle = (id: string) => (isOpen(id) ? close(id) : open(id))

  const handleKeyDown = useEffectEvent(({ key }: KeyboardEvent) => {
    if (key === 'Escape') closeAll()
  })

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <MenuContext.Provider
      value={{
        isOpen,
        open,
        close,
        closeAll,
        toggle,
      }}
    >
      {children}
    </MenuContext.Provider>
  )
}
