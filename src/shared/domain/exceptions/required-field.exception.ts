/**
 * Excepción que representa la falta de un campo requerido.
 * @extends Error
 */
export class RequiredFieldException extends Error {
  /**
   * Constructor de la excepción RequiredFieldException.
   * @param {string} fieldName - El nombre del campo que es requerido.
   */
  constructor(fieldName: string) {
    super(`El campo ${fieldName} es requerido`)
    this.name = 'RequiredFieldException'
    Object.setPrototypeOf(this, RequiredFieldException.prototype)
  }
}
