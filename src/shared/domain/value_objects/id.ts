/**
 * A value object representing a unique identifier
 */
export class Id {
  /**
   * Creates a new ID
   * @param value - The string value of the ID
   */
  constructor(private readonly value: string) {
    this.validate(value)
  }

  /**
   * Validates that the ID value is not empty
   * @param value - The ID value to validate
   * @throws Error if the ID is invalid
   */
  private validate(value: string): void {
    if (!value || value.trim() === '') {
      throw new Error('ID cannot be empty')
    }
  }

  /**
   * Returns the string value of the ID
   * @returns The ID value as a string
   */
  public toString(): string {
    return this.value
  }

  /**
   * Checks if this ID equals another ID
   * @param other - The other ID to compare with
   * @returns True if the IDs are equal, false otherwise
   */
  public equals(other: Id): boolean {
    return this.value === other.value
  }

  /**
   * Generates a new random ID
   * @returns A new ID instance with a random value
   */
  public static generate(): Id {
    const randomId = Math.random().toString(36).substring(2, 15)
    return new Id(randomId)
  }
}
