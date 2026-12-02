/**
 * Canvas rendering for the seasonal 404 runner.
 *
 * Everything is drawn procedurally — no sprite sheet, no image requests, and
 * nothing to load before the game can start.
 */

import {
  GROUND_Y,
  SANTA_HEIGHT,
  SANTA_WIDTH,
  SANTA_X,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  type GameState,
  type Obstacle,
} from './SupaSantaGame.utils'

export type GamePalette = {
  sky: string
  ground: string
  groundLine: string
  hill: string
  text: string
  textMuted: string
}

export const LIGHT_PALETTE: GamePalette = {
  sky: '#EAF4F1',
  ground: '#FFFFFF',
  groundLine: '#BDD8CF',
  hill: '#D6E9E2',
  text: '#1F1F1F',
  textMuted: '#6B7F79',
}

export const DARK_PALETTE: GamePalette = {
  sky: '#121B18',
  ground: '#E8F3EF',
  groundLine: '#8FA9A1',
  hill: '#1C2A25',
  text: '#EDEDED',
  textMuted: '#8B9B96',
}

const SANTA_RED = '#E5484D'
const SANTA_TRIM = '#FFFFFF'
const SANTA_SKIN = '#F0C7A6'
const SANTA_BELT = '#2B2B2B'

const GIFT_COLORS = ['#E5484D', '#3ECF8E', '#F5B700', '#8E6BD8']
const SNOWMAN_BODY = '#FFFFFF'
const SNOWMAN_DETAIL = '#2B2B2B'
const ELEPHANT_BODY = '#6B8BA4'
const ELEPHANT_SHADE = '#55728A'

/**
 * `roundRect` is recent enough that an older engine would throw inside the
 * animation loop and kill the run. Square corners are a fine fallback.
 */
function fillRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
) {
  ctx.beginPath()
  if (typeof ctx.roundRect === 'function') ctx.roundRect(x, y, width, height, radius)
  else ctx.rect(x, y, width, height)
  ctx.fill()
}

function drawHills(ctx: CanvasRenderingContext2D, palette: GamePalette, distance: number) {
  const offset = (distance * 0.2) % 240
  ctx.fillStyle = palette.hill

  for (let i = -1; i < 4; i++) {
    const x = i * 240 - offset
    ctx.beginPath()
    ctx.moveTo(x, GROUND_Y)
    ctx.quadraticCurveTo(x + 60, GROUND_Y - 46, x + 120, GROUND_Y)
    ctx.closePath()
    ctx.fill()
  }
}

function drawGround(ctx: CanvasRenderingContext2D, palette: GamePalette, distance: number) {
  ctx.fillStyle = palette.ground
  ctx.fillRect(0, GROUND_Y, WORLD_WIDTH, WORLD_HEIGHT - GROUND_Y)

  ctx.strokeStyle = palette.groundLine
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo(0, GROUND_Y + 0.5)
  ctx.lineTo(WORLD_WIDTH, GROUND_Y + 0.5)
  ctx.stroke()

  // Speckles that scroll with the world, so motion reads even between obstacles.
  ctx.fillStyle = palette.groundLine
  const offset = distance % 48
  for (let i = -1; i < WORLD_WIDTH / 48 + 1; i++) {
    const x = i * 48 - offset
    ctx.fillRect(x, GROUND_Y + 10, 6, 1)
    ctx.fillRect(x + 22, GROUND_Y + 18, 4, 1)
  }
}

function drawSanta(ctx: CanvasRenderingContext2D, state: GameState) {
  const top = GROUND_Y - state.santaHeight - SANTA_HEIGHT
  const left = SANTA_X

  ctx.save()
  ctx.translate(left, top)

  // Legs: alternate while grounded, tuck up mid-jump.
  ctx.fillStyle = SANTA_BELT
  if (state.santaHeight > 0) {
    ctx.fillRect(4, SANTA_HEIGHT - 6, 7, 5)
    ctx.fillRect(14, SANTA_HEIGHT - 8, 7, 5)
  } else {
    const isLeftForward = Math.floor(state.distance / 14) % 2 === 0
    ctx.fillRect(isLeftForward ? 3 : 7, SANTA_HEIGHT - 6, 6, 6)
    ctx.fillRect(isLeftForward ? 14 : 11, SANTA_HEIGHT - 6, 6, 6)
  }

  // Coat
  ctx.fillStyle = SANTA_RED
  ctx.fillRect(3, 11, SANTA_WIDTH - 6, 13)

  // Belt
  ctx.fillStyle = SANTA_BELT
  ctx.fillRect(3, 19, SANTA_WIDTH - 6, 3)

  // Beard and face
  ctx.fillStyle = SANTA_TRIM
  ctx.fillRect(5, 8, 14, 5)
  ctx.fillStyle = SANTA_SKIN
  ctx.fillRect(7, 5, 10, 4)

  // Hat
  ctx.fillStyle = SANTA_RED
  ctx.beginPath()
  ctx.moveTo(5, 5)
  ctx.lineTo(19, 5)
  ctx.lineTo(16, -2)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = SANTA_TRIM
  ctx.fillRect(4, 4, 16, 2)
  ctx.beginPath()
  ctx.arc(16, -3, 2.5, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawGift(ctx: CanvasRenderingContext2D, obstacle: Obstacle, top: number) {
  const color = GIFT_COLORS[Math.floor(obstacle.variant * GIFT_COLORS.length) % GIFT_COLORS.length]

  ctx.fillStyle = color
  ctx.fillRect(obstacle.x, top, obstacle.width, obstacle.height)

  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(obstacle.x + obstacle.width / 2 - 1.5, top, 3, obstacle.height)
  ctx.fillRect(obstacle.x, top + obstacle.height / 2 - 1.5, obstacle.width, 3)

  ctx.beginPath()
  ctx.arc(obstacle.x + obstacle.width / 2, top - 1, 2.5, 0, Math.PI * 2)
  ctx.fill()
}

function drawSnowman(ctx: CanvasRenderingContext2D, obstacle: Obstacle, top: number) {
  const centerX = obstacle.x + obstacle.width / 2
  const bottom = top + obstacle.height

  ctx.fillStyle = SNOWMAN_BODY
  ctx.beginPath()
  ctx.arc(centerX, bottom - 9, 9, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(centerX, bottom - 21, 7, 0, Math.PI * 2)
  ctx.fill()

  ctx.fillStyle = SNOWMAN_DETAIL
  ctx.fillRect(centerX - 6, bottom - 30, 12, 3)
  ctx.fillRect(centerX - 4, bottom - 34, 8, 5)
  ctx.fillRect(centerX - 3, bottom - 23, 2, 2)
  ctx.fillRect(centerX + 1, bottom - 23, 2, 2)
}

/**
 * The trunk and legs deliberately break the body silhouette — at this size a
 * shape that stays inside its own bounding box just reads as a grey pill.
 */
function drawElephant(ctx: CanvasRenderingContext2D, obstacle: Obstacle, top: number) {
  const bottom = top + obstacle.height
  const bodyTop = top + 2
  const bodyBottom = bottom - 5

  ctx.save()

  // Legs, below the body
  ctx.fillStyle = ELEPHANT_SHADE
  ctx.fillRect(obstacle.x + 13, bodyBottom - 1, 6, 6)
  ctx.fillRect(obstacle.x + 30, bodyBottom - 1, 6, 6)

  ctx.fillStyle = ELEPHANT_BODY
  fillRoundedRect(ctx, obstacle.x + 8, bodyTop, obstacle.width - 8, bodyBottom - bodyTop, 7)

  // Head
  ctx.beginPath()
  ctx.arc(obstacle.x + 11, bodyTop + 9, 9, 0, Math.PI * 2)
  ctx.fill()

  // Trunk, hanging down past the body
  ctx.strokeStyle = ELEPHANT_BODY
  ctx.lineWidth = 4
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.moveTo(obstacle.x + 5, bodyTop + 11)
  ctx.quadraticCurveTo(obstacle.x + 1, bodyTop + 19, obstacle.x + 4, bodyBottom + 3)
  ctx.stroke()

  // Ear
  ctx.fillStyle = ELEPHANT_SHADE
  ctx.beginPath()
  ctx.arc(obstacle.x + 16, bodyTop + 8, 5.5, 0, Math.PI * 2)
  ctx.fill()

  // Eye
  ctx.fillStyle = '#FFFFFF'
  ctx.beginPath()
  ctx.arc(obstacle.x + 8, bodyTop + 7, 1.6, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawObstacle(ctx: CanvasRenderingContext2D, obstacle: Obstacle) {
  const top = GROUND_Y - obstacle.height

  if (obstacle.kind === 'gift') drawGift(ctx, obstacle, top)
  else if (obstacle.kind === 'snowman') drawSnowman(ctx, obstacle, top)
  else drawElephant(ctx, obstacle, top)
}

export function drawGame(
  ctx: CanvasRenderingContext2D,
  state: GameState,
  palette: GamePalette
): void {
  ctx.fillStyle = palette.sky
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT)

  drawHills(ctx, palette, state.distance)
  drawGround(ctx, palette, state.distance)

  for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle)

  drawSanta(ctx, state)
}
