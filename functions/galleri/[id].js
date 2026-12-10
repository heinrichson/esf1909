// /galleri/<id>: the gallery page with Open Graph / Twitter tags for one photo,
// so links shared on Facebook, Messenger etc. show that photo as the preview.
// The browser then opens the photo in the lightbox (site/js/galleri.js).

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function onRequestGet({ request, params, env }) {
  const url = new URL(request.url);
  const id = String(params.id || '');
  if (!/^\d{1,30}$/.test(id)) return Response.redirect(`${url.origin}/galleri`, 302);

  const [pageRes, listRes] = await Promise.all([
    env.ASSETS.fetch(new URL('/galleri', url)),
    env.ASSETS.fetch(new URL('/img/galleri/galleri.json', url)),
  ]);
  const photos = listRes.ok ? await listRes.json() : [];
  const photo = photos.find((p) => p.id === id);
  if (!photo) return Response.redirect(`${url.origin}/galleri`, 302);

  const date = new Date(`${photo.dato}:00`).toLocaleDateString('da-DK', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Copenhagen' });
  const title = photo.tekst || `Billede fra ${date}`;
  const description = photo.tekst ? `${photo.tekst} · ${date} · Espergærde Skytteforening` : `Fra galleriet hos Espergærde Skytteforening, ${date}.`;
  const image = `${url.origin}/img/galleri/full/${id}.jpg`;
  const pageUrl = `${url.origin}/galleri/${id}`;

  const tags = [
    ['property', 'og:type', 'article'],
    ['property', 'og:site_name', 'Espergærde Skytteforening'],
    ['property', 'og:locale', 'da_DK'],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:url', pageUrl],
    ['property', 'og:image', image],
    ['property', 'og:image:width', String(photo.w)],
    ['property', 'og:image:height', String(photo.h)],
    ['property', 'og:image:alt', title],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'description', description],
  ].map(([attr, key, value]) => `<meta ${attr}="${key}" content="${esc(value)}">`).join('\n  ');

  return new HTMLRewriter()
    // drop the page's generic tags so crawlers only see the photo-specific ones
    .on('meta[property^="og:"], meta[name^="twitter:"], meta[name="description"], link[rel="canonical"]', { element: (e) => e.remove() })
    .on('title', { element: (e) => e.setInnerContent(`${title} – Galleri – Espergærde Skytteforening`) })
    .on('head', { element: (e) => e.append(`\n  ${tags}\n  <link rel="canonical" href="${esc(pageUrl)}">\n`, { html: true }) })
    .transform(new Response(pageRes.body, {
      headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'public, max-age=300' },
    }));
}
