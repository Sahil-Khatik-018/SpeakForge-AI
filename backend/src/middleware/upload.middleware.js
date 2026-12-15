import multer from "multer";
import ApiError from "../utils/ApiError.js";

// Audio is processed in-memory and discarded after transcription — V1 does not
// persist raw audio files (no object storage / S3 in scope for zero-budget V1).
// Only the resulting transcript + evaluation are saved to MongoDB.

const MAX_AUDIO_SIZE_BYTES = 15 * 1024 * 1024; // 15MB

const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/webm",
  "audio/wav",
  "audio/x-wav",
  "audio/wave",
  "audio/mp3",
  "audio/mpeg",
  "audio/mp4",
  "audio/aac",
  "audio/x-m4a",
  "audio/m4a",
  "audio/ogg",
  "audio/flac",
];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const baseMimetype = (file.mimetype || "").split(";")[0].toLowerCase().trim();

  if (!ALLOWED_AUDIO_MIME_TYPES.includes(baseMimetype)) {
    return cb(
      new ApiError(400, `Unsupported audio file type: ${file.mimetype}`)
    );
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_AUDIO_SIZE_BYTES,
  },
});

/**
 * Inspects file magic bytes to verify the uploaded buffer actually matches an
 * allowed audio container rather than a spoofed non-audio payload.
 */
export const verifyAudioMagicBytes = (buffer, mimetype) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return false;
  const baseMime = (mimetype || "").split(";")[0].toLowerCase().trim();

  // WebM / Matroska EBML header: 1A 45 DF A3
  if (baseMime === "audio/webm") {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }

  // Ogg: "OggS"
  if (baseMime === "audio/ogg") {
    return buffer.subarray(0, 4).toString("ascii") === "OggS";
  }

  // WAV: "RIFF" ... "WAVE"
  if (
    baseMime === "audio/wav" ||
    baseMime === "audio/x-wav" ||
    baseMime === "audio/wave"
  ) {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WAVE"
    );
  }

  // FLAC: "fLaC"
  if (baseMime === "audio/flac") {
    return buffer.subarray(0, 4).toString("ascii") === "fLaC";
  }

  // MP4 / M4A: "ftyp" at offset 4..8
  if (
    baseMime === "audio/mp4" ||
    baseMime === "audio/m4a" ||
    baseMime === "audio/x-m4a"
  ) {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }

  // MP3: "ID3" tag or MPEG frame sync (0xFF 0xE0+)
  if (baseMime === "audio/mp3" || baseMime === "audio/mpeg") {
    const isId3 = buffer.subarray(0, 3).toString("ascii") === "ID3";
    const isSync = buffer[0] === 0xff && (buffer[1] & 0xe0) === 0xe0;
    return isId3 || isSync;
  }

  // AAC ADTS: 0xFF 0xF0+ (or MP4 container)
  if (baseMime === "audio/aac") {
    const isAdts = buffer[0] === 0xff && (buffer[1] & 0xf0) === 0xf0;
    const isFtyp = buffer.subarray(4, 8).toString("ascii") === "ftyp";
    return isAdts || isFtyp;
  }

  return false;
};

export default upload;
