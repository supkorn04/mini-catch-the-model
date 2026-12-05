const names = { "SM-S931": "Galaxy S25", "SM-A576": "Galaxy A57" };

async function detect() {
  const ua = navigator.userAgent;
  let model = "";
  try {
    const v = await navigator.userAgentData?.getHighEntropyValues(["model"]);
    model = v?.model || "";
  } catch {}
  return model || (/iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) ? "iPad" : "Unknown");
}

async function logVisit(model) {
  let id;
  try {
    id = localStorage.getItem("vid") || crypto.randomUUID();
    localStorage.setItem("vid", id);
  } catch { id = crypto.randomUUID(); }
  // Log once per browser tab session, so refreshes do not add rows
  try { if (sessionStorage.getItem("logged")) return; } catch {}
  const res = await fetch("https://ejmvuuycawpnnrtsyger.supabase.co/functions/v1/log-visit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitor_id: id, model: model.slice(0, 100) })
  });
  if (!res.ok) throw new Error("Log failed: " + res.status);
  try { sessionStorage.setItem("logged", "1"); } catch {}
}

(async () => {
  const model = await detect();
  const key = Object.keys(names).find(k => model.startsWith(k));
  document.getElementById("out").textContent = key ? `${names[key]} (${model})` : model;
  await logVisit(model);
})().catch(console.error);
