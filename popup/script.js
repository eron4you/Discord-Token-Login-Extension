if (document.querySelector(".discord-token-login-popup")) {
  const submitBtn = document.querySelector("#submit");
  const tokenInput = document.querySelector("#token");

  const setStatus = (msg, color = "#5865f2") => {
    tokenInput.style.border = `1px solid ${color}`;
    let statusEl = document.querySelector("#token-status");
    if (!statusEl) {
      statusEl = document.createElement("div");
      statusEl.id = "token-status";
      statusEl.style.marginTop = "6px";
      statusEl.style.fontSize = "12px";
      tokenInput.insertAdjacentElement("afterend", statusEl);
    }
    statusEl.style.color = color;
    statusEl.textContent = msg;
  };

  submitBtn.addEventListener("click", () => {
    const token = tokenInput.value.trim();

    if (!token) {
      setStatus("Token boş olamaz.", "#d93025");
      return;
    }

    submitBtn.disabled = true;
    setStatus("Token doğrulanıyor ve veriler temizleniyor...", "#5865f2");

    chrome.runtime.sendMessage({ type: "token", token }, (res) => {
      submitBtn.disabled = false;

      if (chrome.runtime.lastError) {
        setStatus("Eklenti hatası: " + chrome.runtime.lastError.message, "#d93025");
        return;
      }

      if (!res || !res.ok) {
        setStatus(res?.error || "Token geçersiz veya giriş yapılamadı.", "#d93025");
        return;
      }

      setStatus(`Giriş başlatıldı (${res.username || "OK"}).`, "#1e8e3e");
    });
  });
}