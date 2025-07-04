import vine from '@vinejs/vine'
export const createTaskValidator = vine.compile(
  vine.object({
    objectiveId: vine.number().nullable(),
    parentTaskId: vine.number().nullable(),
    complexityGrade: vine.number().nullable(),
    developmentLevel: vine.number().nullable(),
    developerId: vine.number(),
    taskTitle: vine.string().trim().minLength(2).maxLength(200).nullable(),
    description: vine.string().trim().maxLength(1000).nullable(),
    estimatedPessimisticMinutes: vine.number().nullable(),
    estimatedOptimisticMinutes: vine.number().nullable(),
    estimatedMinutes: vine.number().nullable(),
    actualMinutes: vine.number().nullable(),
    startDate: vine.date(),
    endDate: vine.date().nullable(),
    categoryIds: vine.array(vine.number()).minLength(1),
    status: vine.enum(['in_progress', 'done'])
  })
)
export const updateTaskValidator = vine.compile(
  vine.object({
    taskTitle: vine.string().trim().minLength(2).maxLength(200).nullable().optional(),
    description: vine.string().trim().maxLength(1000).nullable().optional(),
    endDate: vine.date().nullable().optional(),
    status: vine.enum(['in_progress', 'done']).optional()
  })
)
