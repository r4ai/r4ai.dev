import { exec as execCallback } from "node:child_process"
import * as fs from "node:fs/promises"
import { promisify } from "node:util"

const exec = promisify(execCallback)

await fs.rm("udev-gothic", { recursive: true, force: true })
await fs.rm("fonts", { recursive: true, force: true })

// rm "UDEVGothic_v*.zip"
const dirs = await fs.readdir(".", { withFileTypes: true })
for (const dir of dirs) {
  if (dir.name.startsWith("UDEVGothic_v")) {
    if (dir.isDirectory()) await fs.rm(dir.name, { recursive: true })
    else if (dir.isFile() && dir.name.endsWith(".zip")) await fs.rm(dir.name)
  }
}

try {
  await exec("docker image rm udevgothic-woff2-converter")
} catch (e) {
  console.warn("[Error] Failed to remove docker image:", e)
}
