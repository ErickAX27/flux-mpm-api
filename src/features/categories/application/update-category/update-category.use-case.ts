import { UpdateCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import { ReadCategoryPort } from '../../domain/ports/category.ports.js'

/**
 * Caso de uso para la actualización de categorías
 * Maneja la lógica de negocio para actualizar una categoría existente
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class UpdateCategoryUseCase
 */
export class UpdateCategoryUseCase {
  /**
   * Constructor del caso de uso de actualización de categorías
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param categoryRepository - Repositorio que maneja las operaciones de persistencia de categorías
   * @param readCategoryRepository - Repositorio para verificar el estado de la categoría
   */
  constructor(
    private readonly categoryRepository: UpdateCategoryPort,
    private readonly readCategoryRepository: ReadCategoryPort
  ) {}

  /**
   * Ejecuta el caso de uso para actualizar una categoría
   * No permite actualizar categorías que han sido eliminadas
   * @param id - Identificador de la categoría a actualizar
   * @param category - Datos actualizados de la categoría
   * @returns Promise<Category> - Categoría actualizada
   * @throws Error si la categoría no existe o ha sido eliminada
   */
  async execute(id: number, category: Category): Promise<Category> {
    const existingCategory = await this.readCategoryRepository.findById(id)

    if (!existingCategory) {
      throw new Error('La categoría no existe')
    }

    if (existingCategory.deletedAt) {
      throw new Error('No se puede actualizar una categoría eliminada')
    }

    return await this.categoryRepository.update(id, category)
  }
}
