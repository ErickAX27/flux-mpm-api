import vine from '@vinejs/vine'
export const createProjectValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100),
    description: vine.string().trim().maxLength(500).optional(),
    photo: vine.string().trim().minLength(1).maxLength(255).optional(),
    status: vine.enum(['analysis', 'active', 'pause', 'finished', 'cancelled']),
    personId: vine.number().min(1).max(100),
    categoryId: vine.number().min(1).max(100),
    workspaceId: vine.number().min(1),
    projectGid: vine.string().trim().minLength(1).maxLength(100).optional(),
    teamGid: vine.string().trim().minLength(1).maxLength(100).optional()
  })
)
export const updateProjectValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(2).maxLength(100).optional(),
    description: vine.string().trim().minLength(10).maxLength(500).optional(),
    photo: vine.string().trim().minLength(1).maxLength(255).optional(),
    status: vine.enum(['analysis', 'active', 'pause', 'finished', 'cancelled'])
  })
)
