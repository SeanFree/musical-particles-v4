import { noop } from '@/utils'
import { createContext } from 'react'

export interface IMenuContext {
  isOpen: (id: string) => boolean
  open: (id: string) => void
  close: (id: string) => void
  closeAll: () => void
  toggle: (id: string) => void
}

export const MenuContext = createContext<IMenuContext>({
  isOpen: () => false,
  open: noop,
  close: noop,
  closeAll: noop,
  toggle: noop,
})
