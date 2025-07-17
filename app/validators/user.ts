import vine from '@vinejs/vine'

export const createUserValidator = vine.compile(
  vine.object({
    email: vine.string().email(),
    password: vine.string().minLength(8),
    photo: vine.string().url().optional(),
    personId: vine.number(),
    // roleId bloqueado en 2, no editable por el usuario
    roleId: vine.literal(2),
    userGid: vine.string().optional()
  })
)

export const updateUserValidator = vine.compile(
  vine.object({
    email: vine.string().email().optional(),
    password: vine.string().minLength(8).optional(),
    photo: vine.string().url().optional(),
    personId: vine.number().optional(),
    // roleId bloqueado en 2, no editable por el usuario
    roleId: vine.literal(2).optional(),
    userGid: vine.string().optional()
  })
)
