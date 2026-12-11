import MP3Tag from 'mp3tag.js'
import { floor } from './math'
import { bufferToObjectURL } from './blob'

export interface AudioMetadata extends Record<
  string,
  string | number | undefined | null
> {
  artwork: string | null
  artist: string
  album: string
  title: string
  year: string
  genre: string
}

export interface AudioTrack extends AudioMetadata {
  src: string
  duration: number
  index?: number
}

export const getSpectrumWidth = (
  frequency: number,
  nyquist: number,
  domainLength: number,
) => floor((frequency / nyquist) * domainLength)

export const audioFileReader = {
  validate(file: File | Blob) {
    const audio = document.createElement('audio')

    return audio.canPlayType(file.type)
  },
  parseFileData(file: File | Blob) {
    return window.URL.createObjectURL(file)
  },
  getTrackDuration(url: string): Promise<number> {
    return new Promise((resolve) => {
      const audio = document.createElement('audio')

      audio.addEventListener('loadeddata', done)
      audio.src = url

      function done() {
        const { duration } = audio

        audio.removeEventListener('loadeddata', done)

        resolve(duration)
      }
    })
  },
  async getFileTags(file: File | Blob): Promise<AudioMetadata> {
    const tags = await MP3Tag.readBlob(file)

    const {
      artist = 'Artist Unknown',
      title = file instanceof File ? file.name : 'Title Unknown',
      album = 'Album Unknown',
      year = 'Year Unknown',
      genre = 'Genre Unknown',
    } = tags.v1 ?? {}
    const { APIC } = tags.v2 ?? {}
    const artwork = APIC?.length ? bufferToObjectURL(APIC[0]!.data) : null

    return {
      artist,
      album,
      title,
      genre,
      year,
      artwork,
    }
  },
  async readFile(file: File | Blob): Promise<AudioTrack> {
    if (!this.validate(file)) {
      return Promise.reject(
        new TypeError(`Could not load file with type: ${file.type}`),
      )
    } else {
      const src = this.parseFileData(file)
      const duration = await this.getTrackDuration(src)
      const tags = await this.getFileTags(file)

      return {
        src,
        duration,
        ...tags,
      }
    }
  },
}
