import { readFileSync, statSync, writeFileSync } from 'node:fs'
import { crc32, deflateRawSync } from 'node:zlib'

// Lambda needs index.mjs at the zip root. A hand-written zip keeps this the same on every
// platform: Windows' tar.exe is the only built-in tool that writes zips, and GNU tar can't.
const name = Buffer.from('index.mjs')
const data = readFileSync('dist/index.mjs')
const compressed = deflateRawSync(data)
const checksum = crc32(data)

const mtime = statSync('dist/index.mjs').mtime
const dosTime = (mtime.getHours() << 11) | (mtime.getMinutes() << 5) | (mtime.getSeconds() >> 1)
const dosDate = ((mtime.getFullYear() - 1980) << 9) | ((mtime.getMonth() + 1) << 5) | mtime.getDate()

const local = Buffer.alloc(30)
local.writeUInt32LE(0x04034b50, 0)
local.writeUInt16LE(20, 4) // version needed: 2.0, deflate
local.writeUInt16LE(0, 6)
local.writeUInt16LE(8, 8) // deflate
local.writeUInt16LE(dosTime, 10)
local.writeUInt16LE(dosDate, 12)
local.writeUInt32LE(checksum, 14)
local.writeUInt32LE(compressed.length, 18)
local.writeUInt32LE(data.length, 22)
local.writeUInt16LE(name.length, 26)
local.writeUInt16LE(0, 28)

const central = Buffer.alloc(46)
central.writeUInt32LE(0x02014b50, 0)
central.writeUInt16LE(0x0314, 4) // made by Unix, so the external attributes below are file modes
central.writeUInt16LE(20, 6)
central.writeUInt16LE(0, 8)
central.writeUInt16LE(8, 10)
central.writeUInt16LE(dosTime, 12)
central.writeUInt16LE(dosDate, 14)
central.writeUInt32LE(checksum, 16)
central.writeUInt32LE(compressed.length, 20)
central.writeUInt32LE(data.length, 24)
central.writeUInt16LE(name.length, 28)
central.writeUInt16LE(0, 30)
central.writeUInt16LE(0, 32)
central.writeUInt16LE(0, 34)
central.writeUInt16LE(0, 36)
central.writeUInt32LE((0o100644 << 16) >>> 0, 38) // regular file, rw-r--r--: Lambda must be able to read it
central.writeUInt32LE(0, 42) // offset of the local header

const centralOffset = local.length + name.length + compressed.length
const end = Buffer.alloc(22)
end.writeUInt32LE(0x06054b50, 0)
end.writeUInt16LE(0, 4)
end.writeUInt16LE(0, 6)
end.writeUInt16LE(1, 8)
end.writeUInt16LE(1, 10)
end.writeUInt32LE(central.length + name.length, 12)
end.writeUInt32LE(centralOffset, 16)
end.writeUInt16LE(0, 20)

writeFileSync('dist/function.zip', Buffer.concat([local, name, compressed, central, name, end]))
console.log(`dist/function.zip  ${compressed.length} bytes (index.mjs ${data.length} bytes)`)
