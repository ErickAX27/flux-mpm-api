import vine from '@vinejs/vine'
export const createDeveloperValidator = vine.compile(
  vine.object({
    personId: vine.number().min(1),
    gitlabId: vine.string().email().trim().minLength(1).maxLength(100),
    developmentCategoryId: vine.number().min(1).max(100),
    workspaceId: vine.number().min(1)
  })
)
export const updateDeveloperValidator = vine.compile(
  vine.object({
    gitlabId: vine.string().email().trim().minLength(1).maxLength(100),
    developmentCategoryId: vine.number().min(1).max(100)
  })
)
