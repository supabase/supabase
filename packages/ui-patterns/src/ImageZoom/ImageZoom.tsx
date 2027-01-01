'use client'

import { useMountEffect } from 'common/hooks/useMountEffect'

import { attachImageZoom } from './attachImageZoom'

let mountCount = 0
let detach: (() => void) | undefined

// all mounts share one attach. two attaches zoom each image two times
const subscribe = () => {
  mountCount += 1
  if (mountCount === 1) detach = attachImageZoom()
  return () => {
    mountCount -= 1
    if (mountCount === 0) detach?.()
  }
}

export const ImageZoom = () => {
  useMountEffect(subscribe)
  return null
}
