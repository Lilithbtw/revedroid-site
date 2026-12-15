export const REPO = "Lilithbtw/Revedroid";
export const REPO_URL = `https://github.com/${REPO}`;
export const STATE_COOKIE = "star_state";

export function configured(env) {
  return Boolean(env.GITHUB_CLIENT_ID && env.GITHUB_CLIENT_SECRET);
}

export function callbackUrl(request) {
  return `${new URL(request.url).origin}/star/callback`;
}

export function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

export function redirect(location, cookie) {
  const headers = new Headers({
    Location: location,
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow",
  });
  if (cookie) headers.append("Set-Cookie", cookie);
  return new Response(null, { status: 302, headers });
}

export function stateCookie(value, maxAge) {
  return `${STATE_COOKIE}=${value}; Path=/star; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}
