import { Request } from 'express'
import { DeleteObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import multer, { Multer } from 'multer'
import multerS3 from 'multer-s3'
import path from 'path'
import { v4 as uuidv4 } from 'uuid'

type MulterS3UploadConfig = {
  accountId: string
  accessKeyId: string
  secretAccessKey: string
  region?: string
  destinationBucketName: string
  folder: string
}
export type ImageType = 'product' | 'review' | 'user' | 'banner'

const filetypes = /jpeg|jpg|png/

export class MulterS3Uploader {
  private s3: S3Client

  public config: MulterS3UploadConfig

  public uploadFile: Multer

  public deleteImage: (Bucket: string, Key: string) => Promise<void>

  public uploadBase64: (base64: string, pathImage: string) => Promise<string>

  constructor(config: MulterS3UploadConfig) {
    this.s3 = new S3Client({
      region: config.region,
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey
      }
    })

    this.config = config

    this.uploadFile = multer({
      storage: multerS3({
        s3: this.s3,
        bucket: config.destinationBucketName,
        acl: 'public-read',
        key(req: Request, file: Express.Multer.File, cb: (error: any, key?: string | undefined) => void) {
          const typeDefault = file.mimetype.replace('image/', '')
          const suffix = filetypes.test(typeDefault) ? typeDefault : 'png'

          cb(null, MulterS3Uploader.createDestinationFilePath(suffix, config.folder))
        }
      }),
      limits: { fileSize: 1024 * 1024 * 5 }, // 50MB
      fileFilter(req, file, cb) {
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase())
        const mimetype = filetypes.test(file.mimetype.replace('image/', ''))
        if (!mimetype || !extname) {
          req.headers.fileValidateError = 'Up load file that bai'
        }
        return cb(null, true)
      }
    })

    this.deleteImage = async (Bucket: string, Key: string) => {
      if (!Bucket || !Key) {
        return
      }
      const command = new DeleteObjectCommand({
        Bucket,
        Key
      })
      await this.s3.send(command)
    }

    this.uploadBase64 = async (base64: string, pathImage: string) => {
      const buffer = Buffer.from(base64.replace(/^data:image\/\w+;base64,/, ''), 'base64')
      return new Promise((resolve) => {
        const bucket = process.env.CLOUDFLARE_R2_BUCKET

        if (!bucket) {
          throw new Error('CLOUDFLARE_R2_BUCKET environment variable is not defined.')
        }

        const command = new PutObjectCommand({
          Key: pathImage,
          Bucket: bucket,
          Body: buffer,
          ContentEncoding: 'base64'
        })
        const url = process.env.CLOUDFLARE_R2_PUBLIC_HOST_IMAGE
        if (!url) {
          throw new Error('CLOUDFLARE_R2_PUBLIC_HOST_IMAGE environment variable is not defined.')
        }
        this.s3
          .send(command)
          .then((data) => {
            resolve(`${url}/${pathImage}`)
          })
          .catch((err) => {
            resolve('')
          })
      })
    }
  }

  static createDestinationFilePath(suffix: string, folder: string): string {
    return `${folder}/${uuidv4()}.${suffix}`
  }
}

export const multerS3Uploader = (folder: ImageType) => {
  const CLOUDFLARE_R2_ACCOUNT_ID = process.env.CLOUDFLARE_R2_ACCOUNT_ID
  const CLOUDFLARE_R2_ACCESS_KEY_ID = process.env.CLOUDFLARE_R2_ACCESS_KEY_ID
  const CLOUDFLARE_R2_SECRET_ACCESS_KEY = process.env.CLOUDFLARE_R2_SECRET_ACCESS_KEY
  const CLOUDFLARE_R2_BUCKET = process.env.CLOUDFLARE_R2_BUCKET
  if (
    !CLOUDFLARE_R2_ACCOUNT_ID ||
    !CLOUDFLARE_R2_ACCESS_KEY_ID ||
    !CLOUDFLARE_R2_SECRET_ACCESS_KEY ||
    !CLOUDFLARE_R2_BUCKET
  ) {
    throw new Error(
      'CLOUDFLARE_R2_ACCOUNT_ID or CLOUDFLARE_R2_ACCESS_KEY_ID or CLOUDFLARE_R2_SECRET_ACCESS_KEY or CLOUDFLARE_R2_BUCKET is not defined.'
    )
  }
  const upload = new MulterS3Uploader({
    accountId: CLOUDFLARE_R2_ACCOUNT_ID,
    accessKeyId: CLOUDFLARE_R2_ACCESS_KEY_ID,
    secretAccessKey: CLOUDFLARE_R2_ACCESS_KEY_ID,
    region: 'auto',
    destinationBucketName: CLOUDFLARE_R2_BUCKET,
    folder
  })
  return upload
}
