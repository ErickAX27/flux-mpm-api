import { DeleteCategoryPort } from '../../domain/ports/category.ports.js'

/**
 * Caso de uso para la eliminación de categorías
 * Maneja la lógica de negocio para eliminar una categoría existente
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class DeleteCategoryUseCase
 */
export class DeleteCategoryUseCase {
  /**
   * Constructor del caso de uso de eliminación de categorías
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param categoryRepository - Repositorio que maneja las operaciones de persistencia de categorías
   */
  constructor(private readonly categoryRepository: DeleteCategoryPort) {}

  /**
   * Ejecuta el caso de uso para eliminar una categoría
   * @param id - Identificador de la categoría a eliminar
   * @returns Promise<void>
   */
  async execute(id: number): Promise<void> {
    await this.categoryRepository.delete(id)
  }
}
