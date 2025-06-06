import { CreateCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'

/**
 * Caso de uso para la creación de categorías
 * Maneja la lógica de negocio para crear una nueva categoría
 * Implementa el patrón de diseño Repository para la persistencia de datos
 * @class CreateCategoryUseCase
 */
export class CreateCategoryUseCase {
  /**
   * Constructor del caso de uso de creación de categorías
   * Inicializa el repositorio necesario para la persistencia de datos
   * @param categoryRepository - Repositorio que maneja las operaciones de persistencia de categorías
   */
  constructor(private readonly categoryRepository: CreateCategoryPort) {}

  /**
   * Ejecuta el caso de uso para crear una categoría
   * @param category - Datos de la categoría a crear
   * @returns Promise<Category> - Categoría creada
   */
  async execute(category: Category): Promise<Category> {
    return await this.categoryRepository.create(category)
  }
}
