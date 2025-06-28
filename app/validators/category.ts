import vine from '@vinejs/vine'
export const createCategoryValidator = vine.compile(
  vine.object({
    categoryName: vine.string().trim().minLength(2).maxLength(100),
    categoryValue: vine.string().trim().minLength(1).maxLength(100),
    workspaceId: vine.number().min(1)
  })
)
export const updateCategoryValidator = vine.compile(
  vine.object({
    categoryValue: vine.string().trim().minLength(1).maxLength(100)
  })
)
