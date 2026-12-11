import { useContext, useEffect, useEffectEvent, useMemo, type FC } from 'react'
import { AudioPlayerContext, Icon } from '@/components'

export interface SkipControlProps {
  tabIndex?: number
  direction: 'backward' | 'forward'
}

export const SkipControl: FC<SkipControlProps> = ({
  tabIndex = 0,
  direction,
}) => {
  const iconName = direction === 'backward' ? 'skip_previous' : 'skip_next'
  const { playlistIndex, skipPrev, skipNext, trackList, userInitialized } =
    useContext(AudioPlayerContext)
  const handleKeyDown = useEffectEvent(({ key, ctrlKey }: KeyboardEvent) => {
    if (direction === 'backward') {
      if (ctrlKey && key === 'ArrowLeft') skipPrev()
    } else {
      if (ctrlKey && key === 'ArrowRight') skipNext()
    }
  })

  useEffect(() => {
    if (userInitialized) {
      window.addEventListener('keydown', handleKeyDown)

      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [userInitialized, playlistIndex])

  return useMemo(
    () => (
      <button
        className="mp-audio-controls__control mp-reactive-control mp-focus-highlight"
        onClick={direction === 'backward' ? skipPrev : skipNext}
        tabIndex={tabIndex}
      >
        <Icon name={iconName} size="m" />
      </button>
    ),
    [playlistIndex, tabIndex, trackList],
  )
}
