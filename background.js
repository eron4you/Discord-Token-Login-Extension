async function validateDiscordToken(token) {
  const res = await fetch("https://discord.com/api/v9/users/@me", {
    headers: { Authorization: token }
  });
  if (res.status === 401 || res.status === 403) {
    return { valid: false, reason: "Token geçersiz veya süresi dolmuş (HTTP " + res.status + ")." };
  }
  if (!res.ok) {
    return { valid: false, reason: "Doğrulama başarısız (HTTP " + res.status + ")." };
  }
  const user = await res.json();
  return { valid: true, username: user.username };
}

async function closeDiscordTabs() {
  const tabs = await chrome.tabs.query({});
  const ids = tabs
    .filter((t) => typeof t.url === "string" && t.url.includes("discord.com"))
    .map((t) => t.id)
    .filter((id) => typeof id === "number");
  if (ids.length) await chrome.tabs.remove(ids);
}

async function clearDiscordData() {
  await chrome.browsingData.remove(
    {
      origins: [
        "https://discord.com",
        "https://ptb.discord.com",
        "https://canary.discord.com"
      ]
    },
    {
      cookies: true,
      localStorage: true,
      cacheStorage: true,
      indexedDB: true,
      serviceWorkers: true
    }
  );
}

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "token") return;

  (async () => {
    const cleanToken = String(msg.token || "")
      .trim()
      .replace(/^["']+|["']+$/g, "");

    if (!cleanToken) {
      sendResponse({ ok: false, error: "Token boş." });
      return;
    }

    const check = await validateDiscordToken(cleanToken);
    if (!check.valid) {
      // İsteğe bağlı: popup kapalıysa bildirim/badge ile uyar
      chrome.action.setBadgeText({ text: "ERR" });
      chrome.action.setBadgeBackgroundColor({ color: "#d93025" });
      sendResponse({ ok: false, invalidToken: true, error: check.reason });
      return;
    }

    chrome.action.setBadgeText({ text: "OK" });
    chrome.action.setBadgeBackgroundColor({ color: "#1e8e3e" });

    await closeDiscordTabs();
    await clearDiscordData();

    await chrome.tabs.create({
      url: `https://discord.com/channels/@me#discordtoken=${encodeURIComponent(cleanToken)}`
    });

    sendResponse({ ok: true, username: check.username });
  })().catch((err) => {
    sendResponse({ ok: false, error: err?.message || "Bilinmeyen hata." });
  });

  return true;
});