export interface IUpdatePasswordDTO {
  tokenId: number
  newPassword: string
  confirmPassword: string
}

export interface IUpdatePasswordResponseDTO {
  message: string
}
