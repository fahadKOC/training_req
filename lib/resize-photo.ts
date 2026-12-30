const SIZE = 512;
const MAX_BYTES = 10 * 1024 * 1024;

/**
 * Cuts the middle square out of a photo and makes it a small JPEG, in the browser.
 * This also leaves out hidden details such as where it was taken. Returns null when it is not a usable photo.
 */
export async function resizePhoto(file: File): Promise<Blob | null> {
  if (file.size > MAX_BYTES) return null;
  const image = await createImageBitmap(file).catch(() => null);
  if (!image) return null;
  const side = Math.min(image.width, image.height);
  const size = Math.min(side, SIZE);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const draw = canvas.getContext("2d");
  if (!draw) return null;
  // JPEG has no see-through parts, so they become white.
  draw.fillStyle = "white";
  draw.fillRect(0, 0, size, size);
  draw.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
  image.close();
  return new Promise((done) => canvas.toBlob(done, "image/jpeg", 0.85));
}
