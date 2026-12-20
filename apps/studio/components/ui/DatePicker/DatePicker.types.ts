export type Time = {
  HH: string
  mm: string
  ss: string
}

export type TimeType = 'HH' | 'mm' | 'ss'

export interface TimeSplitInputProps {
  time: Time
  setTime: (x: Time) => void
  onPasteTimestamp?: (timestamp: number) => void
  type: 'start' | 'end'
  setStartTime: (x: Time) => void
  setEndTime: (x: Time) => void
  startTime: Time
  endTime: Time
  startDate: any
  endDate: any
}
