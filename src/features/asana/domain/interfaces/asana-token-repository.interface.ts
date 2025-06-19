export interface AsanaTokenRepositoryInterface {
  findByUserId(
    userId: number
  ): Promise<{ accessToken: string; refreshToken: string; expiresAt: string } | null>
  createOrUpdateForUser(
    userId: number,
    accessToken: string,
    refreshToken: string,
    expiresAt: string
  ): Promise<void>
}
