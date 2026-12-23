// Cloud sync with Supabase. Optional: the app works fully offline without it.
// Each signed-in person has one row in the `progress` table holding their whole state as JSON.
// Syncing is pull, merge, push: for every day the most recently changed record wins,
// so ticking tasks on two devices never wipes out the other device's work.
{
const cfg = window.REPS_CONFIG || {};
const $ = id => document.getElementById(id);
const card = $("sync");
if (!cfg.SUPABASE_URL || !cfg.SUPABASE_KEY || !window.Reps) { if (card) card.hidden = true; }
else {
const LIBS = ["https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm", "https://esm.sh/@supabase/supabase-js@2.120.1"];
const ref = new URL(cfg.SUPABASE_URL).hostname.split(".")[0];
const SESSION_KEY = `sb-${ref}-auth-token`;
let sb = null, user = null, timer = null, busy = null, lastAt = null;

const msg = t => { $("syncMsg").textContent = t || ""; };
const redirect = () => location.origin + location.pathname;

// Merge two saved states. Days: newest record wins. Settings: newest change wins.
function merge(a, b) {
  if (!b || typeof b.days !== "object") return a;
  const days = { ...a.days };
  for (const [k, r] of Object.entries(b.days)) {
    const mine = days[k];
    if (!mine || (r.t || 0) > (mine.t || 0)) days[k] = r;
  }
  // Quiz results: one record per calendar day, same rule.
  const quiz = { ...(a.quiz || {}) };
  for (const [k, r] of Object.entries(b.quiz || {})) {
    const mine = quiz[k];
    if (!mine || (r.t || 0) > (mine.t || 0)) quiz[k] = r;
  }
  const set = (b.st || 0) > (a.st || 0) ? { start: b.start, off: b.off, st: b.st } : {};
  if ((b.ct || 0) > (a.ct || 0)) Object.assign(set, { chat: b.chat, ct: b.ct });  // the saved Claude chat link
  return { ...a, ...set, days, quiz };
}
const same = (x, y) => JSON.stringify(x) === JSON.stringify(y);

async function client() {
  if (sb) return sb;
  let mod, last;
  for (const u of LIBS) { try { mod = await import(u); break; } catch (e) { last = e; } }
  if (!mod) throw last;
  const { createClient } = mod;
  sb = createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" }
  });
  sb.auth.onAuthStateChange((ev, session) => {
    const was = user && user.id;
    user = session ? session.user : null;
    paint();
    if (user && user.id !== was) {
      // Tidy the sign-in tokens out of the address bar and go to the Today tab.
      if (/access_token|error_description/.test(location.hash)) history.replaceState(null, "", redirect() + "#today"), dispatchEvent(new HashChangeEvent("hashchange"));
      setTimeout(sync, 0);
    }
  });
  return sb;
}

function paint() {
  const pill = $("syncPill");
  pill.hidden = false;
  pill.classList.toggle("on", !!user);
  pill.innerHTML = user ? "<i></i>Synced to your account" : "<i></i>Sign in to sync across devices";
  $("sync-out").hidden = !!user;
  $("sync-in").hidden = !user;
  if (user) {
    $("who").textContent = user.email || (user.user_metadata && user.user_metadata.user_name) || "your account";
    $("lastSync").textContent = lastAt ? `Last synced ${lastAt.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}.` : "";
    window.Reps.status(navigator.onLine ? "Progress syncs to your account." : "You're offline. Changes are saved on this device and will sync when you're back online.");
  }
}

async function syncOnce() {
  if (!user || !navigator.onLine) return;
  const { data, error } = await sb.from("progress").select("data").eq("user_id", user.id).maybeSingle();
  if (error) throw error;
  const local = window.Reps.state();
  const merged = merge(local, data && data.data);
  if (!same(merged, local)) window.Reps.replace(merged);
  if (!data || !same(merged, data.data)) {
    const { error: e2 } = await sb.from("progress").upsert({ user_id: user.id, data: merged, updated_at: new Date().toISOString() });
    if (e2) throw e2;
  }
  lastAt = new Date();
  paint();
}
async function sync() {
  if (busy) { await busy; }
  busy = syncOnce().then(() => msg(""), e => msg("Couldn't sync just now: " + (e.message || e) + ". Your progress is still saved on this device."));
  await busy; busy = null;
}

// Sign in: email link (works for everyone), optional code, optional GitHub.
$("sendLink").addEventListener("click", async () => {
  const email = $("email").value.trim();
  if (!/^\S+@\S+\.\S+$/.test(email)) { msg("Enter your email address first."); return; }
  $("sendLink").disabled = true; msg("Sending…");
  try {
    const c = await client();
    const { error } = await c.auth.signInWithOtp({ email, options: { emailRedirectTo: redirect() } });
    if (error) throw error;
    msg(matchMedia("(display-mode: standalone)").matches
      ? "Check your email. Copy the sign-in link and paste it below to sign in this app."
      : "Check your email and tap the link to sign in.");
    if (matchMedia("(display-mode: standalone)").matches) $("codeBox").open = true;
  } catch (e) { msg("Couldn't send the email: " + (e.message || e)); }
  $("sendLink").disabled = false;
});
$("verify").addEventListener("click", async () => {
  try {
    const c = await client();
    const raw = $("code").value.trim();
    let error;
    if (/^\d{6,10}$/.test(raw)) {
      // A one-time code, for when the email templates include {{ .Token }}.
      ({ error } = await c.auth.verifyOtp({ email: $("email").value.trim(), token: raw, type: "email" }));
    } else {
      // A pasted email link: https://<project>.supabase.co/auth/v1/verify?token=<hash>&type=magiclink&redirect_to=...
      let u; try { u = new URL(raw); } catch (e) { throw new Error("paste the whole link, starting with https://"); }
      // Some mail apps wrap links in a redirect (…/url?q=<real link>); unwrap it.
      for (const k of ["q", "url", "u"]) { const inner = u.searchParams.get(k); if (inner && /^https?:/.test(inner) && !u.searchParams.get("token")) { u = new URL(inner); break; } }
      const token_hash = u.searchParams.get("token_hash") || u.searchParams.get("token");
      if (!token_hash) throw new Error("this doesn't look like the sign-in link from the email");
      const type = ["magiclink", "signup", "email", "invite"].includes(u.searchParams.get("type")) ? u.searchParams.get("type") : "email";
      ({ error } = await c.auth.verifyOtp({ token_hash, type }));
    }
    if (error) throw error;
    $("code").value = ""; msg("");
  } catch (e) { msg("That didn't work: " + (e.message || e) + ". Links expire after an hour and work once, so send a new one if needed."); }
});
$("gh").hidden = !cfg.GITHUB_LOGIN;
$("gh").addEventListener("click", async () => {
  const c = await client();
  await c.auth.signInWithOAuth({ provider: "github", options: { redirectTo: redirect() } });
});
// The pill on Today jumps to the sign-in card on the Plan tab.
$("syncPill").addEventListener("click", () => {
  location.hash = "plan";
  setTimeout(() => { card.scrollIntoView({ behavior: "smooth", block: "start" }); if (!user) $("email").focus({ preventScroll: true }); }, 50);
});
paint();
$("syncNow").addEventListener("click", () => { msg("Syncing…"); sync(); });
$("signOut").addEventListener("click", async () => {
  await sb.auth.signOut();
  lastAt = null; msg("Signed out. Your progress stays on this device.");
  window.Reps.status("Progress is saved on this phone. Sign in under Plan to sync it, or back it up in Settings.");
});

// Push shortly after each change, and pull when the app comes back to the foreground or online.
addEventListener("reps:saved", () => { if (!user) return; clearTimeout(timer); timer = setTimeout(sync, 1500); });
document.addEventListener("visibilitychange", () => { if (!document.hidden && user) sync(); });
addEventListener("online", () => { if (user) sync(); });
addEventListener("offline", paint);

// Only load the Supabase library when it's needed: a saved session, or a sign-in link being opened.
let hasSession = false;
try { hasSession = !!localStorage.getItem(SESSION_KEY); } catch (e) {}
if (hasSession || /access_token|error_description/.test(location.hash)) {
  client().then(c => c.auth.getSession()).catch(() => window.Reps.status("You're offline. Changes are saved on this device and will sync when you're back online."));
}
const err = /error_description=([^&]+)/.exec(location.hash);
if (err) msg("Sign-in failed: " + decodeURIComponent(err[1].replace(/\+/g, " ")) + ". Try sending a new link.");
}
}
