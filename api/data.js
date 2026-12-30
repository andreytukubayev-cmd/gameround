// Прослойка между страницей и Apps Script: забирает данные дашборда и помнит их, чтобы страница открывалась сразу.
// Ключей и паролей здесь нет. Сменится ссылка /exec, поменять её здесь и в index.html (FAR).
const FAR = "https://script.google.com/macros/s/AKfycbxXSMEwkM5UFW2L6DAW2s2zd-yroEcol7Sznj2_JLLJrU80X7o_SfkYWAhqNJlspGWg/exec";

module.exports = async (req, res) => {
  const prices = /[?&]data=prices(&|$)/.test(req.url || "");
  try {
    const answer = await fetch(FAR + (prices ? "?data=prices" : "?data=1"), { redirect: "follow", signal: AbortSignal.timeout(25000) });
    const text = await answer.text();
    const x = JSON.parse(text); // пришла страница вместо данных: ошибка, запоминать такое нельзя
    if (!answer.ok || !x.d || x.d.error) throw new Error("данных нет");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=604800, stale-if-error=604800"); // старое отдаём сразу, новое берём следом
    res.statusCode = 200;
    res.end(text);
  } catch (e) {
    console.error(e.message);
    res.setHeader("Cache-Control", "no-store");
    res.statusCode = 502;
    res.end('{"error":true}');
  }
};
module.exports.config = { maxDuration: 30 };
