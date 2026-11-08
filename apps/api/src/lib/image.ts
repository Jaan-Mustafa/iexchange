import { PhotonImage, SamplingFilter, resize } from "@cf-wasm/photon/workerd";
import {
  IMAGE_FULL_EDGE,
  IMAGE_THUMB_EDGE,
  MAX_IMAGE_BYTES,
  MAX_LISTING_IMAGES,
} from "@iexchange/shared";

export { MAX_IMAGE_BYTES, MAX_LISTING_IMAGES };

const MAX_INPUT_PIXELS = 24_000_000;

export type ImageType = "jpeg" | "png" | "webp";

export type ProcessedImage = {
  full: Uint8Array;
  thumb: Uint8Array;
  width: number;
  height: number;
};

export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (bytes.length < 12) return null;

  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "jpeg";
  }

  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "png";
  }

  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }

  return null;
}

export function readDimensions(
  bytes: Uint8Array,
  type: ImageType,
): { width: number; height: number } | null {
  try {
    if (type === "png") {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      return { width: view.getUint32(16), height: view.getUint32(20) };
    }

    if (type === "jpeg") {
      let offset = 2;
      while (offset + 9 < bytes.length) {
        if (bytes[offset] !== 0xff) {
          offset += 1;
          continue;
        }

        const marker = bytes[offset + 1];
        if (marker === 0xd8 || marker === 0xd9) {
          offset += 2;
          continue;
        }
        if (marker === 0xda) break;

        const length = (bytes[offset + 2] << 8) | bytes[offset + 3];
        const isFrame =
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc;

        if (isFrame) {
          return {
            height: (bytes[offset + 5] << 8) | bytes[offset + 6],
            width: (bytes[offset + 7] << 8) | bytes[offset + 8],
          };
        }

        offset += 2 + length;
      }
    }
  } catch {
    return null;
  }

  return null;
}

function fit(width: number, height: number, edge: number) {
  const scale = Math.min(1, edge / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function processImage(bytes: Uint8Array): ProcessedImage {
  const source = PhotonImage.new_from_byteslice(bytes);
  let full: PhotonImage | null = null;
  let thumb: PhotonImage | null = null;

  try {
    const width = source.get_width();
    const height = source.get_height();
    const fullSize = fit(width, height, IMAGE_FULL_EDGE);

    full = resize(source, fullSize.width, fullSize.height, SamplingFilter.Lanczos3);

    const thumbSize = fit(fullSize.width, fullSize.height, IMAGE_THUMB_EDGE);
    thumb = resize(full, thumbSize.width, thumbSize.height, SamplingFilter.Lanczos3);

    return {
      full: full.get_bytes_webp(),
      thumb: thumb.get_bytes_webp(),
      width: fullSize.width,
      height: fullSize.height,
    };
  } finally {
    thumb?.free();
    full?.free();
    source.free();
  }
}

export function pixelLimitIssues(
  dimensions: { width: number; height: number } | null,
): boolean {
  return !!dimensions && dimensions.width * dimensions.height > MAX_INPUT_PIXELS;
}
