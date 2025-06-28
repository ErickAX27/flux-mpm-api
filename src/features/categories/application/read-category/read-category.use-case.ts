import { ReadCategoryPort } from '../../domain/ports/category.ports.js'
import { Category, CategoryFilters } from '../../domain/interfaces/category.interface.js'

/**
 * Caso de uso para la lectura de categorías
 * Maneja la lógica de negocio para obtener una o todas las categorías
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class ReadCategoryUseCase
 */
export class ReadCategoryUseCase {
  /**
   * Constructor del caso de uso de lectura de categorías
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param categoryRepository - Repositorio que maneja las operaciones de persistencia de categorías
   */
  constructor(private readonly categoryRepository: ReadCategoryPort) {}

  /**
   * Ejecuta el caso de uso para obtener todas las categorías activas
   * @param filters - Filtros opcionales para la búsqueda
   * @returns Promise<Category[]> - Lista de categorías no eliminadas
   */
  async findAll(filters?: CategoryFilters): Promise<Category[]> {
    const categories = await this.categoryRepository.findAll(filters)
    return categories.filter((category) => !category.deletedAt)
  }

  /**
   * Ejecuta el caso de uso para obtener una categoría por su ID
   * Solo retorna categorías que no han sido eliminadas
   * @param id - Identificador de la categoría a buscar
   * @returns Promise<Category | null> - Categoría encontrada o null si no existe o está eliminada
   */
  async findById(id: number): Promise<Category | null> {
    const category = await this.categoryRepository.findById(id)
    if (!category || category.deletedAt) {
      return null
    }
    return category
  }
}
