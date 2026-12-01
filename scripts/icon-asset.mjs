import { randomUUID } from "node:crypto"
import { rename, rm } from "node:fs/promises"
import sharp from "sharp"

export async function writeTargetPng(destination, data, width, height) {
  const temporary = destination + "." + randomUUID() + ".tmp"
  try {
    await sharp(data, { failOn: "warning" })
      .rotate()
      .resize(width, height, { fit: "contain", background: "#0A0A0F" })
      .png()
      .toFile(temporary)
    await rename(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
}
