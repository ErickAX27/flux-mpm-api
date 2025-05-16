/**
 * Excepción que representa la falta de todos los campos requeridos.
 * @extends Error
 */
export class RequiredAllFieldsException extends Error {
  /**
   * Constructor de la excepción RequiredAllFieldsException.
   */
  constructor() {
    super('Todos los campos con (*) son requeridos')
    this.name = 'RequiredAllFieldsException'
    Object.setPrototypeOf(this, RequiredAllFieldsException.prototype)
  }
}
