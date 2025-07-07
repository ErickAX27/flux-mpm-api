import vine from '@vinejs/vine'
export const createTaskValidator = vine.compile(
  vine.object({
    objectiveId: vine.number().nullable(),
    parentTaskId: vine.number().nullable(),
    complexityGrade: vine.number().nullable(),
    developmentLevel: vine.number().nullable(),
    developerId: vine.number(),
    taskGid: vine.string().trim().maxLength(100).nullable(),
    taskCode: vine.string().trim().maxLength(100).nullable(),
    taskTitle: vine.string().trim().minLength(2).maxLength(200).nullable(),
    description: vine.string().trim().maxLength(1000).nullable(),
    estimatedPessimisticMinutes: vine.number().nullable(),
    estimatedOptimisticMinutes: vine.number().nullable(),
    estimatedMinutes: vine.number().nullable(),
    actualMinutes: vine.number().nullable(),
    slackByComplexity: vine.number().nullable(),
    slackByDevelopmentLevel: vine.number().nullable(),
    implementationTimeMinutes: vine.number().nullable(),
    incidentSlack: vine.number().nullable(),
    assignedMinutes: vine.number().nullable(),
    slackPercentageGc: vine.number().nullable(),
    slackPercentageSdl: vine.number().nullable(),
    slackPercentageTotal: vine.number().nullable(),
    assignedActualMinutes: vine.number().nullable(),
    status: vine.enum(['in_progress', 'done']),
    startDate: vine.string().trim().maxLength(100).nullable(),
    endDate: vine.string().trim().maxLength(100).nullable(),
    categoryIds: vine.array(vine.number()).minLength(1)
  })
)
export const updateTaskValidator = vine.compile(
  vine.object({
    taskTitle: vine.string().trim().minLength(2).maxLength(200).nullable().optional(),
    description: vine.string().trim().maxLength(1000).nullable().optional(),
    endDate: vine.string().trim().maxLength(100).nullable().optional(),
    status: vine.enum(['in_progress', 'done']).optional()
  })
)
