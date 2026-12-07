// يقرأ RSS لكل قناة في data/channels.json، ويبعت إشعار OneSignal لمتابعي القناة بس
// لما ينزل فيديو جديد، ويحدّث data/state.json وdata/channels.json.
import fs from "node:fs/promises";

const CHANNELS = "data/channels.json";
const STATE = "data/state.json";
const SITE = process.env.SITE_URL || "https://youssefalsemary.github.io";
const APP_ID = process.env.ONESIGNAL_APP_ID;
const REST_KEY = process.env.ONESIGNAL_REST_KEY;
const MAX_SEEN = 40;
const MAX_VIDEOS = 6;

function parseFeed(xml) {
  const out = [];
  const entries = xml.split("<entry>").slice(1);
  for (const raw of entries) {
    const e = raw.split("</entry>")[0];
    const id = (e.match(/<yt:videoId>([^<]+)<\/yt:videoId>/) || [])[1];
    const title = (e.match(/<title>([\s\S]*?)<\/title>/) || [])[1];
    const published = (e.match(/<published>([^<]+)<\/published>/) || [])[1];
    if (!id) continue;
    out.push({
      id,
      title: decodeEntities((title || "").trim()),
      published: (published || "").slice(0, 10)
    });
  }
  return out;
}

function decodeEntities(s) {
  return s
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

async function readJson(path, fallback) {
  try { return JSON.parse(await fs.readFile(path, "utf8")); }
  catch { return fallback; }
}

async function push({ channel, video }) {
  if (!APP_ID || !REST_KEY) {
    console.log(`[skip-push] no OneSignal credentials; would notify ${channel.id}: ${video.title}`);
    return false;
  }
  const body = {
    app_id: APP_ID,
    filters: [{ field: "tag", key: `ch_${channel.id}`, relation: "=", value: "1" }],
    headings: { ar: channel.name, en: channel.name },
    contents: { ar: video.title, en: video.title },
    url: `${SITE}/#${channel.id}`,
    chrome_web_icon: `${SITE}/assets/logo.jpg`,
    chrome_web_badge: `${SITE}/assets/logo.jpg`
  };
  const res = await fetch("https://api.onesignal.com/notifications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Key ${REST_KEY}`
    },
    body: JSON.stringify(body)
  });
  const text = await res.text();
  console.log(`[push] ${channel.id} -> ${res.status} ${text.slice(0, 300)}`);
  return res.ok;
}

async function pushTest() {
  if (!APP_ID || !REST_KEY) { console.log("[test-push] no OneSignal credentials"); return; }
  const body = {
    app_id: APP_ID,
    filters: [{ field: "tag", key: process.env.TEST_TAG || "ch_mahadaratakbeshiaka", relation: "=", value: "1" }],
    headings: { ar: "حبر وعقل", en: "Hibr wa Aql" },
    contents: {
      ar: "إشعار تجريبي: كل حاجة شغالة. أول ما ينزل فيديو جديد من مدرس بتتابعه، هتلاقيه هنا.",
      en: "Test notification: everything works."
    },
    url: SITE + "/"
  };
  const res = await fetch("https://api.onesignal.com/notifications", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Key " + REST_KEY },
    body: JSON.stringify(body)
  });
  console.log("[test-push] " + res.status + " " + (await res.text()).slice(0, 300));
}

const channels = await readJson(CHANNELS, []);
if ((process.env.TEST_PUSH || "").toLowerCase() === "yes") { await pushTest(); }
const state = await readJson(STATE, {});
let changed = false;

for (const channel of channels) {
  if (!channel.channelId) continue;
  const res = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${channel.channelId}`, {
    headers: { "User-Agent": "hebr-wa-aql-feed-check/1.0" }
  });
  if (!res.ok) { console.log(`[feed] ${channel.id} HTTP ${res.status}`); continue; }
  const videos = parseFeed(await res.text());
  if (!videos.length) continue;

  const st = state[channel.id] || { seen: [] };
  const seen = new Set(st.seen);
  const fresh = videos.filter(v => !seen.has(v.id)).reverse(); // الأقدم الأول
  const firstRun = st.seen.length === 0;

  if (!firstRun) {
    for (const video of fresh) await push({ channel, video });
  } else {
    console.log(`[seed] ${channel.id}: first run, recording ${videos.length} videos without notifying`);
  }

  st.seen = [...videos.map(v => v.id), ...st.seen.filter(id => !videos.some(v => v.id === id))].slice(0, MAX_SEEN);
  state[channel.id] = st;

  // القنوات المثبّتة (اللي يوسف اختار فيديوهاتها بنفسه) منلمسش فيديوهاتها
  if (!channel.pinned) {
    const top = videos.slice(0, MAX_VIDEOS);
    const same = JSON.stringify(channel.videos || []) === JSON.stringify(top);
    if (!same) { channel.videos = top; changed = true; }
  }
}

await fs.writeFile(STATE, JSON.stringify(state, null, 2) + "\n");
if (changed) await fs.writeFile(CHANNELS, JSON.stringify(channels, null, 2) + "\n");
console.log(changed ? "channels.json updated" : "channels.json unchanged");
