import { useContext, useEffect, useEffectEvent, useState, type FC } from 'react'
import { classNames } from '@/utils'
import {
  AppControls,
  AudioPlayerContext,
  AudioPlayerControls,
  TrackInfo,
} from '@/components'

import './AppMenu.scss'

export const AppMenu: FC = () => {
  const { isEditingTrack, userInitialized } = useContext(AudioPlayerContext)
  const [isOpen, setIsOpen] = useState(false)
  const [acknowledged, setAcknowledged] = useState(userInitialized)
  const tabIndex = isOpen ? 0 : -1

  if (acknowledged !== userInitialized) {
    setAcknowledged(userInitialized)
    if (userInitialized) setIsOpen(true)
  }

  const classList = classNames({
    'mp-app-menu': true,
    [`mp-app-menu--open`]: isOpen,
  })

  const onKeyDown = useEffectEvent(({ key, altKey }: KeyboardEvent) => {
    if (!isEditingTrack) {
      if (altKey && key === 'm') setIsOpen(!isOpen)
      if (!isOpen) window.focus()
    }
  })

  useEffect(() => {
    if (userInitialized) {
      window.addEventListener('keydown', onKeyDown)

      return () => window.removeEventListener('keydown', onKeyDown)
    }
  }, [userInitialized])

  return (
    <aside className={classList} aria-hidden={!isOpen}>
      <div className="mp-app-menu__wrapper content-wrapper">
        <TrackInfo tabIndex={tabIndex} />
        <AudioPlayerControls tabIndex={tabIndex} />
        <AppControls tabIndex={tabIndex} />
      </div>
    </aside>
  )
}
