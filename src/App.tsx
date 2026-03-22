import { MODAL_IDS, SLIDER_MENU_IDS } from '@/constants'
import {
  AppInfoModal,
  AppMenu,
  AudioCore,
  DropFileOverlay,
  DeleteTrackModal,
  FileErrorModal,
  Loader,
  MenuProvider,
  ParticleSphereMenu,
  ParticleProvider,
  PlaylistMenu,
  TrackInfoModal,
} from '@/components'

const App = () => {
  window.focus()

  return (
    <>
      <header className="sr-only">
        <h1>Musical Particles 4</h1>
      </header>
      <main role="main">
        <MenuProvider ids={[...MODAL_IDS, ...SLIDER_MENU_IDS]}>
          <AudioCore>
            <ParticleProvider>
              <ParticleSphereMenu />
            </ParticleProvider>
            <PlaylistMenu />
            <AppMenu />
            <DropFileOverlay />
            <FileErrorModal />
            <TrackInfoModal />
            <DeleteTrackModal />
            <AppInfoModal />
            <Loader />
          </AudioCore>
        </MenuProvider>
      </main>
    </>
  )
}

export default App
