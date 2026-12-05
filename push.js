/* 86AutoPro — visitor-side push notification toggle.
   Only the PUBLIC VAPID key lives here. The private key stays in Supabase secrets. */

const SUPABASE_URL = "https://pcpzktqktjamtyrekwid.supabase.co";
const SUPABASE_KEY = "sb_publishable_XPgXVzuaPDgK9iKZgGOIVg_SpiwcwuO";
const VAPID_PUBLIC_KEY = "BN5nwJYMPLyAP2MoCJeeUWxzwAZvqUHkBTLtKb_FcCNhxULpMR9LqebG7NRQZRuc_2M5M58oCsRknfs5q0u7S6s";   // <-- Step 2 of the setup guide

const btn = document.getElementById("notifyBtn");
const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const ua = navigator.userAgent || "";
const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const keyReady = VAPID_PUBLIC_KEY && !VAPID_PUBLIC_KEY.startsWith("PASTE_");

function toast(text) {
  let t = document.getElementById("pushToast");
  if (!t) {
    t = document.createElement("div");
    t.id = "pushToast";
    t.setAttribute("role", "status");
    t.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translate(-50%,20px);opacity:0;max-width:90vw;text-align:center;background:rgba(25,25,25,.8);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:#fff;border:1px solid rgba(240,0,24,.7);padding:12px 20px;border-radius:999px;font:600 14px Inter,sans-serif;z-index:1000000;transition:.3s;pointer-events:none;box-shadow:0 8px 30px rgba(0,0,0,.6)";
    document.body.appendChild(t);
  }
  t.textContent = text;
  requestAnimationFrame(() => { t.style.opacity = "1"; t.style.transform = "translate(-50%,0)"; });
  clearTimeout(t._h);
  t._h = setTimeout(() => { t.style.opacity = "0"; t.style.transform = "translate(-50%,20px)"; }, 3600);
}

function setUI(on) {
  btn.classList.toggle("on", on);
  btn.setAttribute("aria-pressed", String(on));
  btn.innerHTML = on ? '🔔 <span class="nb-text">Notifications on</span>' : '🔕 <span class="nb-text">Enable notifications</span>';
}

function urlB64ToUint8Array(b64) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((c) => c.charCodeAt(0)));
}

async function rpc(name, body) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error("Server said " + r.status);
}

async function saveToServer(sub) {
  const j = sub.toJSON();
  await rpc("save_push_subscription", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth });
}

async function getReg() {
  return navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready);
}

async function subscribe() {
  if (Notification.permission === "denied") {
    toast("Notifications are blocked. Allow them in your browser's site settings.");
    return;
  }
  const perm = await Notification.requestPermission();      // asked ONLY after the click
  if (perm !== "granted") { toast("No problem — you can enable them any time."); return; }
  const reg = await getReg();
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlB64ToUint8Array(VAPID_PUBLIC_KEY) });
  try { await saveToServer(sub); }
  catch (e) { await sub.unsubscribe().catch(() => {}); throw e; }
  setUI(true);
  toast("🔔 You'll be notified when a new car is added!");
}

async function unsubscribe() {
  const reg = await getReg();
  const sub = await reg.pushManager.getSubscription();
  if (sub) {
    try { await rpc("remove_push_subscription", { p_endpoint: sub.endpoint }); } catch (_) {}
    await sub.unsubscribe();
  }
  setUI(false);
  toast("Notifications turned off.");
}

async function init() {
  if (!btn) return;
  if (isIOS && !isStandalone) {                // iPhone Safari: push only works from the Home Screen app
    btn.hidden = false; setUI(false);
    btn.addEventListener("click", () => toast("On iPhone: tap Share → Add to Home Screen, then open 86AutoPro from there."));
    return;
  }
  if (!supported || !keyReady) {
    if (supported && !keyReady) console.warn("push.js: VAPID public key not set yet.");
    return;                                      // button stays hidden
  }
  btn.hidden = false;
  try {
    const reg = await getReg();
    const sub = await reg.pushManager.getSubscription();
    if (sub && Notification.permission === "granted") { setUI(true); saveToServer(sub).catch(() => {}); }
    else setUI(false);
  } catch (e) { console.error("Push init failed:", e); setUI(false); }

  btn.addEventListener("click", async () => {
    btn.disabled = true;
    try {
      const reg = await getReg();
      const existing = await reg.pushManager.getSubscription();
      if (existing) await unsubscribe(); else await subscribe();
    } catch (e) {
      console.error(e);
      toast("Couldn't change notifications. Please try again.");
    } finally { btn.disabled = false; }
  });
}
init();
