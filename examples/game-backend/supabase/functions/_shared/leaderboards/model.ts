export type GetLeaderboardRequest = {
  limit?: number // used as page size / before & after size
  offset?: number // if set toggles using paging.
}

export type GetLeaderboardResponse = {
  user_id: string
  leaderboard_config_id: number
  score: number
  position: number
  total_rows: number
  total_pages: number
}

export type SubmitScoreRequest = {
  [key: string]: number
}

export type LeaderboardConfig = {
  id: number
  key: string
  leaderboard_processing_type_id: number
  name: string
  start_date: Date
  finish_date: Date
}
