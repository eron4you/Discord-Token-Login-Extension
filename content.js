(function () {
  const hash = window.location.hash;
  if (!hash || !hash.includes("discordtoken=")) return;

  const params = new URLSearchParams(hash.slice(1));
  const rawToken = params.get("discordtoken");
  if (!rawToken) return;

  const token = rawToken.trim().replace(/^["']+|["']+$/g, "");
  if (!token) return;

  history.replaceState(null, "", window.location.pathname + window.location.search);

  try {
    localStorage.clear();
    localStorage.setItem("token", JSON.stringify(token));
  } catch (e) {
    console.error("localStorage yazılamadı:", e);
  }
})();