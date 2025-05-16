import axios from 'axios'
import type { AuthEntity } from '../../domain/entities/auth.entity.js'

/**
 * Repositorio de autenticación que se comunica con una API externa
 * Implementa los puertos de autenticación definidos en el dominio
 */
export class AuthApiRepository {
  /**
   * Realiza la autenticación del usuario mediante una llamada a la API
   * @param {AuthEntity} authEntity Entidad de autenticación con las credenciales del usuario
   * @returns {Promise<AuthEntity>} Promesa con la entidad de autenticación actualizada tras el inicio de sesión
   * @throws {Error} Si ocurre algún error durante la comunicación con la API
   */
  async login(authEntity: AuthEntity): Promise<AuthEntity> {
    try {
      const payload = {
        email: authEntity.props.credentials?.email,
        password: authEntity.props.credentials?.password
      }

      const response = await axios.post('/api/auth/login', payload, {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      })

      return response.data
    } catch (error) {
      throw error
    }
  }

  /**
   * Cierra la sesión del usuario actual mediante una llamada a la API
   * @returns {Promise<void>} Promesa que se resuelve cuando el cierre de sesión se completa
   * @throws {Error} Si ocurre algún error durante la comunicación con la API
   */
  async logout(): Promise<void> {
    try {
      await axios.post(
        '/api/auth/logout',
        {},
        {
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          }
        }
      )
    } catch (error) {
      throw error
    }
  }

  /**
   * Obtiene el usuario actualmente autenticado mediante una llamada a la API
   * @returns {Promise<AuthEntity | null>} Promesa con la entidad de autenticación del usuario actual o null si no hay usuario autenticado
   * @throws {Error} Si ocurre algún error durante la comunicación con la API
   */
  async getCurrentUser(): Promise<AuthEntity | null> {
    try {
      const response = await axios.get('/api/auth/me', {
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        }
      })

      if (!response.data) {
        return null
      }

      return response.data
    } catch (error) {
      throw error
    }
  }
}
