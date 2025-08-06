import vine from '@vinejs/vine'

export const addDeveloperValidator = vine.compile(
  vine.object({
    developerId: vine.number(),
    role: vine
      .enum(['guest', 'planner', 'reporter', 'developer', 'maintainer', 'owner'])
      .optional(),
    expirationDate: vine.string().optional()
  })
)
