import axios, { AxiosError } from 'axios'

export const uploadFilesImage = async (imagesId: string[], locations: string[]) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/upload/`, {
      images_id: imagesId,
      locations: locations
    })
    console.log(response.data)
    // console.log(response);

    // Handle success response here
    return response
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError
      if (axiosError.response) {
        console.error('Request failed with response:', axiosError.response.data)
        // Handle error response from server
      } else {
        console.error('Request failed with error:', axiosError.message)
        // Handle other types of errors (network error, etc.)
      }
    } else {
      console.error('Request failed with unknown error:', error)
      // Handle unknown errors
    }
  }
}

export const deleteFilesImage = async (image_id: string) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/delete/`, {
      id: image_id
    })
    console.log(response.data)
    // console.log(response);

    // Handle success response here
    return response
  } catch (error: any) {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError
      if (axiosError.response) {
        console.error('Request failed with response:', axiosError.response.data)
        // Handle error response from server
      } else {
        console.error('Request failed with error:', axiosError.message)
        // Handle other types of errors (network error, etc.)
      }
    } else {
      console.error('Request failed with unknown error:', error)
      // Handle unknown errors
    }
  }
}
