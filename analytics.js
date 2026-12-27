const endpoint = "https://data.upupdays.com";
const source = sources[location.origin];
const queue =
  source && crypto.randomUUID
    ? openBrowserStorage(source).catch(() => null)
    : null;
const encode = (value) => new TextEncoder().encode(JSON.stringify(value));
function base64(bytes) {
  let binary = "";
  for (const n of new Uint8Array(bytes)) binary += String.fromCharCode(n);
  return btoa(binary)
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
let config,
  expiry = 0,
  timer,
  busy = false,
  retry = 1000,
  batch = 50;
async function envelope(events) {
  const { subtle } = crypto;
  if (Date.now() >= expiry) {
    const res = await request("/api/v1/ingest/public-key");
    if (!res.ok) throw Error("Public key " + res.status);
    config = await res.json();
    expiry = Date.now() + config.max_age * 1000;
  }
  const header = base64(
    encode({ alg: "RSA-OAEP-256", enc: "A256GCM", kid: config.kid, source }),
  );
  const rsa = await subtle.importKey(
    "jwk",
    config.jwk,
    { name: "RSA-OAEP", hash: "SHA-256" },
    false,
    ["encrypt"],
  );
  const raw = crypto.getRandomValues(new Uint8Array(32)),
    iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await subtle.importKey("raw", raw, "AES-GCM", false, ["encrypt"]);
  const wrapped = await subtle.encrypt("RSA-OAEP", rsa, raw);
  const cipher = new Uint8Array(
    await subtle.encrypt(
      { name: "AES-GCM", iv, additionalData: new TextEncoder().encode(header) },
      key,
      encode({ events }),
    ),
  );
  return [
    header,
    base64(wrapped),
    base64(iv),
    base64(cipher.slice(0, -16)),
    base64(cipher.slice(-16)),
  ].join(".");
}
function request(path, body) {
  const headers = { "X-Project-Key": source };
  if (body) headers["Content-Type"] = "application/jose";
  return fetch(endpoint + path, {
    method: body ? "POST" : "GET",
    headers,
    body,
    signal: AbortSignal.timeout(12000),
    referrerPolicy: "no-referrer",
  });
}
function schedule(ms = 350) {
  if (queue && !timer && !busy) timer = setTimeout(flush, ms);
}
async function flush() {
  timer = null;
  const db = await queue;
  if (!db || busy || !navigator.onLine) return;
  busy = true;
  let delay = 0;
  try {
    const rows = await db.peek(batch);
    if (!rows.length) return;
    const stale = rows.filter(
      (e) => Date.parse(e.occurred_at) < Date.now() - 604800000,
    );
    if (stale.length) await db.remove(stale.map((e) => e.event_id));
    const events = rows.filter((e) => !stale.includes(e));
    if (events.length) {
      const res = await request("/api/v1/events", await envelope(events));
      if (res.status === 409) expiry = 0;
      if (res.status === 413) batch = Math.max(1, Math.floor(batch / 2));
      if (!res.ok) throw Error("Upload " + res.status);
      const { results } = await res.json();
      const ids = [];
      for (const r of results) {
        if (!events[r.index] || r.event_id !== events[r.index].event_id)
          continue;
        if (r.status === "rejected")
          console.warn("Analytics rejection", r.code);
        if (["accepted", "duplicate", "rejected"].includes(r.status))
          ids.push(r.event_id);
      }
      if (!ids.length) throw Error("Missing acknowledgements");
      await db.remove(ids);
    }
    retry = 1000;
    delay = 100;
  } catch (error) {
    console.warn("Analytics retry", error.message);
    delay = retry;
    retry = Math.min(300000, retry * 2);
  } finally {
    busy = false;
    if (delay) schedule(delay);
  }
}
async function track(event_name, properties) {
  if (!queue) return;
  try {
    const db = await queue;
    if (!db) return;
    await db.append({
      event_id: crypto.randomUUID(),
      event_name,
      properties,
      schema_version: 1,
      occurred_at: new Date().toISOString(),
      device_id: db.deviceId(),
    });
    schedule();
  } catch {
    console.warn("Analytics storage unavailable");
  }
}
const page = {
  page_key: document.body.dataset.page,
  page_name: document.body.dataset.label,
};
const names = {
  midnight_lights: "午夜熄灯",
  slide_nine: "数字滑轨",
  rainbow_towers: "彩虹塔",
  gold_rail: "黄金矿工·磁轨",
  block_pop: "方块爆破·十二步",
  mocha_mart: "摩卡小铺",
  filter_0: "全部",
  filter_1: "小工具",
  filter_2: "小游戏",
  random: "随机探索",
  about_top: "顶部关于",
  about_bottom: "底部关于",
  language: "语言选择",
  sunny_pairs: "阳光配对",
  silivue: "Silivue 隐私政策",
  bookmark: "BookmarkCipher",
  stillmint: "Stillmint",
  mediakit: "MediaKit",
};
function clickEvent(feature_key, button_key) {
  return track("feature_click", {
    ...page,
    feature_key,
    button_key,
    element_name: names[button_key] || button_key,
  });
}
function used(feature_key) {
  if (queue)
    track("feature_used", {
      page_key: page.page_key,
      feature_key,
      operation_id: crypto.randomUUID(),
    });
}
const seen = new Set();
let observer;
function observeControls() {
  if (!queue || document.hidden) return;
  if (!seen.has("home")) {
    seen.add("home");
    track("page_view", page);
    schedule();
  }
  observer?.disconnect();
  if (!window.IntersectionObserver) return;
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const element_key = entry.target.dataset.key;
        if (
          document.hidden ||
          entry.intersectionRatio < 0.5 ||
          seen.has(element_key)
        )
          continue;
        seen.add(element_key);
        track("element_view", {
          ...page,
          element_key,
          element_name: names[element_key] || element_key,
        });
      }
    },
    { threshold: 0.5 },
  );
  document.querySelectorAll("[data-key]").forEach((el) => observer.observe(el));
}

document.addEventListener("visibilitychange", observeControls);
window.addEventListener("online", () => schedule(0));
