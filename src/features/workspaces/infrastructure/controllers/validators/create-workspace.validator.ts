import vine from '@vinejs/vine'

/**
 * Validador para la creación de workspaces
 */
export const createWorkspaceValidator = vine.compile(
  vine.object({
    name: vine.string().trim().minLength(1).maxLength(255),
    workspaceGid: vine.string().trim().minLength(1).maxLength(255)
  })
)
