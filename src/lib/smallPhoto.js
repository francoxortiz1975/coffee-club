// A profile photo small enough to live in the account row: a centred square, 192px, JPEG (about 10 KB).
export async function smallPhoto(source, size = 192) {
  const img = new Image()
  img.src = source
  await img.decode()
  const side = Math.min(img.naturalWidth, img.naturalHeight)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f5f0e8'   // behind transparent images
  ctx.fillRect(0, 0, size, size)
  ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size)
  return canvas.toDataURL('image/jpeg', 0.82)
}
