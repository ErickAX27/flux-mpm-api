import vine from '@vinejs/vine'
export const createDeveloperValidator = vine.compile(
  vine.object({
    personId: vine.number().min(1).max(100),
    asanaId: vine.string().email().trim().minLength(1).maxLength(100),
    gitlabId: vine.string().email().trim().minLength(1).maxLength(100),
    developmentCategoryId: vine.number().min(1).max(100)
  })
)
export const updateDeveloperValidator = vine.compile(
  vine.object({
    asanaId: vine.string().email().trim().minLength(1).maxLength(100),
    gitlabId: vine.string().email().trim().minLength(1).maxLength(100),
    developmentCategoryId: vine.number().min(1).max(100)
  })
)
