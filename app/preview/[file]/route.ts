import { previewFile, mediaPath } from '@/lib/chatImage';
import { site } from '@/lib/site';

// Only relay public JPEG covers from our own storage. Never follow redirects.
export async function GET(_: Request, {params}: {params: Promise<{file:string}>}) {
  const {file} = await params;
  if (!previewFile.test(file)) return new Response(null,{status:404});
  const url = new URL(mediaPath+file, process.env.NEXT_PUBLIC_SUPABASE_URL);
  try {
    const photo = await fetch(url, {redirect:'error', signal:AbortSignal.timeout(4500)});
    const size = Number(photo.headers.get('content-length'));
    if (photo.status===200 && photo.headers.get('content-type')?.split(';')[0]==='image/jpeg'
        && photo.body && size<=1048576) {
      // Storage can send a chunked response without a content-length.
      const reader = photo.body.getReader();
      const parts: Uint8Array[] = [];
      let length = 0;
      while (true) {
        const {done,value} = await reader.read();
        if (done) break;
        length += value.length;
        if (length > 1048576) {
          await reader.cancel();
          return Response.redirect(site+'/undangan.jpg',302);
        }
        parts.push(value);
      }
      const bytes = new Uint8Array(length);
      let offset = 0;
      for (const part of parts) {
        bytes.set(part, offset);
        offset += part.length;
      }
      if (bytes[0]===255 && bytes[1]===216 && bytes[2]===255) {
        return new Response(bytes,{headers:{
          'Content-Type':'image/jpeg','Content-Length':String(bytes.length),
          'Cache-Control':'public, max-age=3600','X-Content-Type-Options':'nosniff'
        }});
      }
    }
  } catch {
    // Keep a branded card available during storage outages.
  }
  return Response.redirect(site+'/undangan.jpg',302);
}
