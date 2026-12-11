import { useContext, useEffect, useEffectEvent, useMemo, type FC } from 'react'
import { AudioPlayerContext, Button, Icon, MenuContext } from '@/components'
import { TRACK_INFO_MODAL_ID } from '@/constants'

import './TrackInfo.scss'

export const TrackInfo: FC<{ tabIndex?: number }> = ({ tabIndex = 0 }) => {
  const { currentTrack, isEditingTrack, trackList, userInitialized } =
    useContext(AudioPlayerContext)
  const { open, isOpen, toggle } = useContext(MenuContext)
  const _isOpen = isOpen(TRACK_INFO_MODAL_ID)
  const handleKeyDown = useEffectEvent(({ key, altKey }: KeyboardEvent) => {
    if (altKey && key === 'i') toggle(TRACK_INFO_MODAL_ID)
  })

  useEffect(() => {
    if (userInitialized) {
      window.addEventListener('keydown', handleKeyDown)

      return () => window.removeEventListener('keydown', handleKeyDown)
    }
  }, [userInitialized])

  return useMemo(
    () => (
      <div className="mp-track-info">
        <Button
          ariaExpanded={_isOpen}
          ariaHasPopup
          ariaLabelText="Open Track Info"
          className="mp-track-info__open mp-focus-highlight"
          handleClick={() => open(TRACK_INFO_MODAL_ID)}
          id="btn-open-track-info"
          variant="inline"
          tabIndex={tabIndex}
        >
          <figure className="mp-track-info__image">
            {currentTrack && currentTrack.artwork ? (
              <img
                height="54"
                width="54"
                src={currentTrack.artwork}
                alt={`Album art for ${currentTrack.album}`}
              />
            ) : (
              <Icon name="insert_photo" size="xl" />
            )}
          </figure>
        </Button>
        <div className="mp-track-info__metadata">
          <p className="mp-track-info__title">
            {currentTrack && currentTrack.title}
          </p>
          <p className="mp-track-info__artist">
            {currentTrack && currentTrack.artist}
          </p>
        </div>
      </div>
    ),
    [currentTrack, isEditingTrack, _isOpen, tabIndex, trackList],
  )
}
