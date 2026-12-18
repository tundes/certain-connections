/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const input = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, "recordings", "full-walkthrough.webm");
const output = path.join(__dirname, "recordings", "walkthrough-2min.mp4");

if (!fs.existsSync(input)) {
  console.error(`Input recording not found: ${input}`);
  process.exit(1);
}

const ffprobe = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", input], { encoding: "utf8" });
if (ffprobe.status !== 0) {
  console.error(ffprobe.stderr.trim() || "ffprobe failed");
  process.exit(1);
}

const duration = Number.parseFloat(ffprobe.stdout.trim());
if (!Number.isFinite(duration) || duration <= 0) {
  console.error("Could not determine recording duration");
  process.exit(1);
}

const speed = Math.max(1, duration / 120);
if (speed > 1.5) console.warn(`Warning: speed-up is ×${speed.toFixed(2)}, above ×1.5`);

fs.mkdirSync(path.dirname(output), { recursive: true });
const ffmpeg = spawnSync("ffmpeg", [
  "-y",
  "-i", input,
  "-filter:v", `setpts=(PTS-STARTPTS)/${speed.toFixed(6)},fps=30`,
  "-an",
  "-movflags", "+faststart",
  "-preset", "medium",
  "-crf", "23",
  output,
], { stdio: "inherit" });

if (ffmpeg.status !== 0) process.exit(ffmpeg.status || 1);
console.log(`Speed-up: ×${speed.toFixed(2)} for ${duration.toFixed(2)} seconds`);
console.log(`Saved: ${output}`);
