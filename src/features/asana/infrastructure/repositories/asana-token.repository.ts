/**
 * Repositorio para manejar el almacenamiento seguro de tokens de Asana.
 * Los tokens se guardan encriptados en la base de datos.
 */
import AsanaToken from '#models/asana_token'
import crypto from 'node:crypto'
import type { AsanaTokenRepositoryInterface } from '../../domain/interfaces/asana-token-repository.interface.js'

const encryptionKey = crypto
  .createHash('sha256')
  .update(process.env.ASANA_TOKEN_SECRET || 'cambia_esto_en_env')
  .digest()
const ivLength = 16

/**
 * Encripta un texto usando AES-256-CBC.
 * @param {string} text Texto a encriptar
 * @returns {string} Texto encriptado en base64
 */
function encrypt(text: string): string {
  const iv = crypto.randomBytes(ivLength)
  const cipher = crypto.createCipheriv('aes-256-cbc', encryptionKey, iv)
  let encrypted = cipher.update(text)
  encrypted = Buffer.concat([encrypted, cipher.final()])
  return iv.toString('hex') + ':' + encrypted.toString('hex')
}

/**
 * Desencripta un texto encriptado con AES-256-CBC.
 * @param {string} text Texto encriptado
 * @returns {string} Texto desencriptado
 */
function decrypt(text: string): string {
  const textParts = text.split(':')
  const iv = Buffer.from(textParts[0], 'hex')
  const encryptedText = Buffer.from(textParts[1], 'hex')
  const decipher = crypto.createDecipheriv('aes-256-cbc', encryptionKey, iv)
  let decrypted = decipher.update(encryptedText)
  decrypted = Buffer.concat([decrypted, decipher.final()])
  return decrypted.toString()
}

/**
 *
 */
export class AsanaTokenRepository implements AsanaTokenRepositoryInterface {
  /**
   * Busca el token de Asana por el ID de usuario.
   * @param userId ID del usuario
   * @returns Token de Asana desencriptado o null
   */
  async findByUserId(
    userId: number
  ): Promise<{ accessToken: string; refreshToken: string; expiresAt: string } | null> {
    const token = await AsanaToken.query().where('user_id', userId).first()
    if (!token) return null
    return {
      accessToken: decrypt(token.accessToken),
      refreshToken: decrypt(token.refreshToken),
      expiresAt: token.expiresAt
    }
  }

  /**
   * Crea o actualiza el token de Asana para un usuario, encriptando los valores.
   * @param userId ID del usuario
   * @param accessToken Token de acceso
   * @param refreshToken Token de refresco
   * @param expiresAt Fecha de expiración
   */
  async createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<void> {
    const encryptedAccessToken = encrypt(accessToken)
    const encryptedRefreshToken = encrypt(refreshToken)
    await AsanaToken.updateOrCreate(
      { userId },
      { accessToken: encryptedAccessToken, refreshToken: encryptedRefreshToken, expiresAt }
    )
  }
}
