/**
 * DTO para la creación de un desarrollador
 */
export interface CreateDeveloperDto {
  personId: number
  level:
    | 'SDL TRAINEE'
    | 'SDL1'
    | 'SDL2'
    | 'SDL3'
    | 'SDL TECH LEADER'
    | 'SDL HEAD LEADER'
    | 'SDL SPECIALIST'
  asanaId: string
  gitlabId: string
}
