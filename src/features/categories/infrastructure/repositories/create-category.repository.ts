import { CreateCategoryPort } from '../../domain/ports/category.ports.js'
import { Category } from '../../domain/interfaces/category.interface.js'
import CategoryModel from '#models/category'

/**
 * Implementación del repositorio para la creación de categorías
 */
export class CategoryRepository implements CreateCategoryPort {
  /**
   * Crea una nueva categoría en la base de datos
   * @param category - Datos de la categoría a crear
   * @returns Promise<Category> - Categoría creada
   */
  async create(category: Category): Promise<Category> {
    const categoryName = category.categoryName
    const code = categoryName!
      .split(' ')
      .filter((word) => word !== 'de' && word !== 'para' && word !== 'no')
      .map((word) => word[0].toUpperCase())
      .join('')
    let newCode = `${code}001`

    // Obtener códigos existentes de forma alternativa
    const existingCategories = await CategoryModel.query()
      .where('categoryName', categoryName!)
      .whereNull('deletedAt') // Asegurarse de que no se incluyan categorías eliminadas
      .exec()

    const existingCodes = existingCategories.map((cat) => cat.code)

    if (existingCodes.length > 0) {
      const highestNumber = existingCodes.reduce((max: number, current: string) => {
        const number = Number.parseInt(current.replace(code, ''), 10) || 0
        return number > max ? number : max
      }, 0)

      newCode = `${code}${(highestNumber + 1).toString().padStart(3, '0')}`
    }

    category.code = newCode
    const newCategory = await CategoryModel.create(category)
    return newCategory
  }
}
