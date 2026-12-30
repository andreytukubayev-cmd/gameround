// Личная страница студента: передаёт запрос в Apps Script и сразу забывает. Ничего не запоминается и не пишется в журнал.
// Кто спрашивает, проверяет Apps Script по подписи Telegram. Ключей и паролей здесь нет.
const FAR = "https://script.google.com/macros/s/AKfycbxXSMEwkM5UFW2L6DAW2s2zd-yroEcol7Sznj2_JLLJrU80X7o_SfkYWAhqNJlspGWg/exec";

module.exports = async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  const end = (code, text) => { res.statusCode = code; res.end(text); };
  if (req.method !== "POST") return end(405, '{"error":"open"}');
  try {
    const body = typeof req.body === "string" ? req.body : JSON.stringify(req.body || {});
    if (body.length > 9000) return end(413, '{"error":"sign"}');
    const answer = await fetch(FAR, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body, redirect: "follow", signal: AbortSignal.timeout(28000) });
    const text = await answer.text();
    const x = JSON.parse(text); // пришла страница вместо данных: в Apps Script прежний код
    if (!x.me && !x.error) throw new Error("данных нет");
    end(200, text);
  } catch (e) {
    console.error(e.name);
    end(502, '{"error":"busy"}');
  }
};
module.exports.config = { maxDuration: 30 };
