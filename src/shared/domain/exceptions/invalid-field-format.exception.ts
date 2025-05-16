/**
 * Excepción que representa un formato de campo inválido.
 * @extends Error
 */
export class InvalidFieldFormatException extends Error {
  /**
   * Constructor de la excepción InvalidFieldFormatException.
   * @param {string} fieldName - El nombre del campo que tiene un formato inválido.
   */
  constructor(fieldName: string) {
    super(`El campo ${fieldName} tiene un formato inválido`)
    this.name = 'InvalidFieldFormatException'
    Object.setPrototypeOf(this, InvalidFieldFormatException.prototype)
  }
}
