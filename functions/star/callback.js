// GET /star/callback
// GitHub sends the visitor back here after they approve (or decline) the app.
// We swap the code for a user token, star the repository, revoke the token so
// nothing is kept, and open the repository. Any failure still ends on the repo.
import {
  REPO,
  REPO_URL,
  STATE_COOKIE,
  callbackUrl,
  configured,
  readCookie,
  redirect,
  stateCookie,
} from "../../lib/github-star.js";

const API_HEADERS = {
  Accept: "application/vnd.github+json",
  "X-GitHub-Api-Version": "2022-11-28",
  "User-Agent": "revedroid-site",
};

export async function onRequestGet(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const done = () => redirect(REPO_URL, stateCookie("", 0));

  if (!configured(env) || !code || !state || state !== readCookie(request, STATE_COOKIE)) {
    return done();
  }

  try {
    const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
      method: "POST",
      headers: { Accept: "application/json", "Content-Type": "application/json" },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: callbackUrl(request),
      }),
    });
    const { access_token: token } = await tokenResponse.json();
    if (!token) return done();

    await fetch(`https://api.github.com/user/starred/${REPO}`, {
      method: "PUT",
      headers: { ...API_HEADERS, Authorization: `Bearer ${token}` },
      body: "",
    });

    context.waitUntil(
      fetch(`https://api.github.com/applications/${env.GITHUB_CLIENT_ID}/token`, {
        method: "DELETE",
        headers: {
          ...API_HEADERS,
          Authorization: `Basic ${btoa(`${env.GITHUB_CLIENT_ID}:${env.GITHUB_CLIENT_SECRET}`)}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ access_token: token }),
      }).catch(() => {}),
    );
  } catch {
    // Starring is a courtesy; never strand the visitor on an error page.
  }

  return done();
}

// Keep crawler probes on the same non-indexable redirect path.
export { onRequestGet as onRequestHead };
