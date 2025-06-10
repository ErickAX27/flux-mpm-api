import vine from '@vinejs/vine'
export const createObjectiveValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),
    projectId: vine.number().min(1).max(100),
    objective: vine.string().trim().minLength(100).maxLength(500)
  })
)
export const updateObjectiveValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),
    objective: vine.string().trim().minLength(100).maxLength(500)
  })
)
