const fs = require("fs");
const path = require("path");
const ffmpeg = require("fluent-ffmpeg");
const ffmpegPath = require("ffmpeg-static");

ffmpeg.setFfmpegPath(ffmpegPath);

const OUT_DIR = path.join(__dirname, "assets", "frames");
fs.mkdirSync(OUT_DIR, { recursive: true });

ffmpeg(path.join(__dirname, "1.mp4"))
  .setStartTime(2.0)
  .setDuration(2.25) // de 2.0s até 4.25s
  .outputOptions([
    "-vf",
    "crop=iw:ih*0.93:0:ih*0.07,fps=12,scale=640:-1,colorkey=0x00FF00:0.28:0.12,despill=type=green,format=yuva420p",
    "-c:v", "libwebp",
    "-q:v", "75",
    "-loop", "0"
  ])
  .output(path.join(OUT_DIR, "frame_%03d.webp"))
  .on("end", () => console.log("Concluído! Frames WebP transparentes salvos em assets/frames/"))
  .on("error", (err) => console.error("Erro:", err.message))
  .run();