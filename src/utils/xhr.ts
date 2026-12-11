const hostUrl = 'https://mp-app-v4.s3.amazonaws.com/'

export const fetchFile = async (fileName: string): Promise<Blob | null> => {
  try {
    const response = await fetch(`${hostUrl}${fileName}`)

    if (response.ok) {
      const data = await response.blob()

      return data
    } else {
      const { status, statusText } = response

      console.error({ status, statusText })

      return null
    }
  } catch (err) {
    console.error(err)

    return null
  }
}
