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
    const letterPart = categoryName!
      .split(' ')
      .filter((word) => !['de', 'para', 'no'].includes(word.toLowerCase()))
      .map((word) => word[0].toUpperCase())
      .join('')
      .substring(0, 6)

    let numericPart = '001'
    let newCode = `${letterPart}${numericPart}`

    const existingCategories = await CategoryModel.query()
      .where('categoryName', categoryName!)
      .where('workspaceId', category.workspaceId!)
      .whereNull('deletedAt')
      .andWhere('code', 'like', `${letterPart}%`)
      .exec()

    if (existingCategories.length > 0) {
      const highestNumber = existingCategories.reduce((max, cat) => {
        const currentNumberStr = cat.code.slice(-3)
        const currentNumber = Number.parseInt(currentNumberStr, 10)
        return currentNumber > max ? currentNumber : max
      }, 0)

      numericPart = (highestNumber + 1).toString().padStart(3, '0')
      newCode = `${letterPart}${numericPart}`
    }

    category.code = newCode
    const newCategory = await CategoryModel.create(category)
    return newCategory
  }
}
