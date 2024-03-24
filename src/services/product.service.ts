import { AppError } from '@/config/appError'
import axios, { AxiosError } from 'axios'

export const uploadFilesImageService = async (imagesId: string[], locations: string[]) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/upload/`, {
      images_id: imagesId,
      locations: locations
    })
    console.log(response.data)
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

export const deleteFilesImageService = async (image_id: string) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/delete/`, {
      id: image_id
    })
    console.log(response.data)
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

export const searchByImageBase64 = async (base64Image: string) => {
  try {
    const response = await axios.post(`${process.env.FASTAPI_BACKEND_URL}/search_base64/`, {
      image_base64: base64Image,
    });
    const images_id = response.data.similar_images_id
    console.log("images_id", images_id);
    return images_id
  } catch (error) {
    throw new AppError('BAD_REQUEST', 'FAILED')
  }
}
