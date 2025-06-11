import vine from '@vinejs/vine'
export const createPersonValidator = vine.compile(
  vine.object({
    firstName: vine.string().trim().minLength(3).maxLength(100),
    lastName: vine.string().trim().minLength(3).maxLength(100),
    secondLastName: vine.string().trim().minLength(3).maxLength(100).optional(),
    curp: vine.string().trim().minLength(18).maxLength(18).toUpperCase().optional(),
    rfc: vine.string().trim().minLength(12).maxLength(13).toUpperCase().optional(),
    phone: vine.string().trim().minLength(10).maxLength(10),
    personalEmail: vine.string().trim().email(),
    birthdate: vine.date()
  })
)

export const updatePersonValidator = vine.compile(
  vine.object({
    firstName: vine.string().trim().minLength(3).maxLength(100).optional(),
    lastName: vine.string().trim().minLength(3).maxLength(100).optional(),
    secondLastName: vine.string().trim().minLength(3).maxLength(100).optional(),
    phone: vine.string().trim().minLength(10).maxLength(10).optional(),
    personalEmail: vine.string().trim().email().optional()
  })
)
