// Keep the original cover for the invitation and preserve its framing in chat.
export async function sharePhoto(file: File) {
  const image = await createImageBitmap(file);
  try {
    const scale = 600 / Math.max(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const width = image.width * scale;
    const height = image.height * scale;
    ctx.filter = 'blur(18px)';
    ctx.drawImage(image, -50, -50, 700, 700);
    ctx.filter = 'none';
    ctx.drawImage(image, (600-width)/2, (600-height)/2, width, height);
    const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (blob) return new File([blob], 'preview.jpg', { type: 'image/jpeg' });
  } finally {
    image.close();
  }
}
