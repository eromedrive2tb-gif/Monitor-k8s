import path from "path";

interface S3Object {
  path: string;
  size: number;
  timestamp: string;
}

interface FilterResult {
  isValid: boolean;
  reason: string;
}

interface FormattedMessage {
  path: string;
  size: number;
  timestamp: string;
}

const VALID_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp", ".bmp"]);
const EXCLUDE_PATTERN = "banner";

export function isValidFile(obj: S3Object): FilterResult {
  const filePath = obj.path || "";

  // Ignore directories (keys ending with /)
  if (filePath.endsWith("/")) {
    return { isValid: false, reason: "directory" };
  }

  // Check for banner exclusion (case-insensitive)
  if (filePath.toLowerCase().includes(EXCLUDE_PATTERN.toLowerCase())) {
    return { isValid: false, reason: "contains_banner" };
  }

  // Check file extension
  const ext = path.extname(filePath).toLowerCase();
  if (!VALID_EXTENSIONS.has(ext)) {
    return { isValid: false, reason: "invalid_extension" };
  }

  return { isValid: true, reason: "valid" };
}

export function formatMessage(obj: S3Object): FormattedMessage {
  return {
    path: obj.path,
    size: obj.size,
    timestamp: obj.timestamp,
  };
}
