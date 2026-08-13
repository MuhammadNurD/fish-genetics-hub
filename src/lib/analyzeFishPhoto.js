const MAX_IMAGE_BYTES = 3 * 1024 * 1024;

export async function fileToBase64(file) {
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error('Photo must be under 3 MB. Try a smaller image or crop closer to the fish.');
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read the photo.'));
        return;
      }
      const [, base64 = ''] = result.split(',');
      resolve({ base64, mimeType: file.type || 'image/jpeg' });
    };
    reader.onerror = () => reject(new Error('Could not read the photo.'));
    reader.readAsDataURL(file);
  });
}

export async function analyzeFishPhoto(request) {
  const response = await fetch('/api/analyze-fish', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new Error(
      payload?.error ??
        'Photo analysis is unavailable. Deploy to Vercel with OPENAI_API_KEY set, or run `npx vercel dev` locally.',
    );
  }

  return response.json();
}
