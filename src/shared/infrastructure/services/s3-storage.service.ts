import { S3Client, PutObjectCommand, GetObjectCommand } from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'

/**
 * Servicio para interactuar con S3 (Digital Ocean Spaces) para subir y obtener imágenes.
 */
export class S3StorageService {
  private s3: S3Client
  private bucket: string
  private rootName: string
  private url: string

  /**
   * Inicializa el servicio S3 con las variables de entorno.
   */
  constructor() {
    this.s3 = new S3Client({
      region: process.env.AWS_DEFAULT_REGION,
      endpoint: process.env.AWS_ENDPOINT,
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!
      },
      forcePathStyle: false
    })
    this.bucket = process.env.AWS_BUCKET!
    this.rootName = process.env.AWS_ROOT_NAME || ''
    this.url = process.env.AWS_URL || ''
  }

  /**
   * Sube una imagen a S3 y retorna la URL pública.
   * @param {Buffer} fileBuffer - Buffer de la imagen.
   * @param {string} fileName - Nombre del archivo (incluyendo prefijo de carpeta si aplica).
   * @param {string} contentType - Tipo MIME del archivo.
   * @returns {Promise<string>} URL pública de la imagen subida.
   */
  async uploadImage(fileBuffer: Buffer, fileName: string, contentType: string): Promise<string> {
    const key = this.rootName ? `${this.rootName}/${fileName}` : fileName
    await this.s3.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        Body: fileBuffer,
        ContentType: contentType,
        ACL: 'public-read'
      })
    )
    return `${this.url}/${key}`
  }

  /**
   * Obtiene una URL firmada temporal para acceder a la imagen.
   * @param {string} fileName - Nombre del archivo (incluyendo prefijo de carpeta si aplica).
   * @param {number} expiresIn - Tiempo de expiración en segundos (por defecto 3600).
   * @returns {Promise<string>} URL firmada temporalmente.
   */
  async getSignedUrl(fileName: string, expiresIn = 3600): Promise<string> {
    const key = this.rootName ? `${this.rootName}/${fileName}` : fileName
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key
    })
    return getSignedUrl(this.s3, command, { expiresIn })
  }
}
