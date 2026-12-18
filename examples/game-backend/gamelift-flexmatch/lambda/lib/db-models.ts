export interface match {
  id: number
  user_id: string
  ticket_id: string
  status: string
  status_message?: string
  status_reason?: string
  game_session_connection_info?: object
  created_date: Date
  completed_date?: Date
}
