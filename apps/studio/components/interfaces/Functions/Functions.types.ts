export interface Commands {
  command: string
  description: string
  jsx?: () => void
  comment?: string
}
