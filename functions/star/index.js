// GET /star
// Sends the visitor to GitHub to approve the Revedroid Star app, which only has
// the "Starring" permission. Without the app's credentials configured, it just
// opens the repository.
import { REPO_URL, callbackUrl, configured, redirect, stateCookie } from "../../lib/github-star.js";

export async function onRequestGet({ request, env }) {
  if (!configured(env)) return redirect(REPO_URL);

  const state = crypto.randomUUID();
  const authorize = new URL("https://github.com/login/oauth/authorize");
  authorize.searchParams.set("client_id", env.GITHUB_CLIENT_ID);
  authorize.searchParams.set("redirect_uri", callbackUrl(request));
  authorize.searchParams.set("state", state);

  return redirect(authorize.toString(), stateCookie(state, 600));
}

// HEAD requests must not fall through to the static 404 page.
export { onRequestGet as onRequestHead };
