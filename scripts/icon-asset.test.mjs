import assert from "node:assert/strict"
import { mkdtemp, readFile, readdir, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import test from "node:test"
import sharp from "sharp"
import { writeTargetPng } from "./icon-asset.mjs"

test("a JPEG becomes a PNG of the required size and a bad response preserves it", async (t) => {
  const directory = await mkdtemp(join(tmpdir(), "prana-icon-"))
  t.after(() => rm(directory, { recursive: true, force: true }))
  const output = join(directory, "icon.png")
  const jpeg = await sharp({ create: { width: 8, height: 4, channels: 3, background: "#c06080" } })
    .jpeg().toBuffer()

  await writeTargetPng(output, jpeg, 192, 192)
  const bytes = await readFile(output)
  const image = await sharp(bytes).metadata()
  assert.equal(image.format, "png")
  assert.deepEqual([image.width, image.height], [192, 192])

  await assert.rejects(writeTargetPng(output, Buffer.from("<html>service unavailable</html>"), 192, 192))
  assert.deepEqual(await readFile(output), bytes)
  assert.deepEqual(await readdir(directory), ["icon.png"])
})
