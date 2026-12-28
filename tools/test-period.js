// 기간 선택과 두 해 비교 계산 확인. 사용법: node tools/test-period.js
const fs = require("fs"), path = require("path"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const code = html.split("/* ---------- 기간 ---------- */")[1].split("/* ---------- 기간 끝 ---------- */")[0];
const { periodOptions, cardYear, yearDiff, suggestIO } = new Function(code + ";return {periodOptions,cardYear,yearDiff,suggestIO}")();
const ts = d => Date.parse(d + "T12:00:00") / 1000;
const mk = (d, cat, n) => Array.from({ length: n }, () => ({ date: d, ts: d ? ts(d) : 0, cat }));
const all = [...mk("2025-05-01", "요리", 15), ...mk("2025-06-01", "여행", 5), ...mk("2026-12-01", "요리", 5), ...mk("2026-12-02", "수영", 15), ...mk("", "책", 3)];

assert.deepStrictEqual(periodOptions(all, ts("2027-01-05")), [["", "전체", 43], ["3m", "최근 3개월", 20], ["2026", "2026년", 20], ["2025", "2025년", 20]]);
assert.strictEqual(cardYear(all, "", ts("2026-12-28")), 2026);
assert.strictEqual(cardYear(all, "", ts("2027-01-05")), 2026); // 1월에는 지난해를 돌아본다
assert.strictEqual(cardYear(all, "2025", ts("2027-01-05")), 2025);
assert.strictEqual(cardYear(mk("2024-03-01", "책", 1), "", ts("2027-01-05")), 2024);
const d = yearDiff(all, 2026);
assert.deepStrictEqual([d.up, d.down], [{ c: "수영", a: 0, b: 75, d: 75 }, { c: "요리", a: 75, b: 25, d: -50 }]);
assert.strictEqual(yearDiff(all, 2025).prev, null); // 2024년 저장이 없으면 비교하지 않는다
const half = [...mk("2026-02-01", "요리", 15), ...mk("2026-03-01", "책", 5), ...mk("2026-09-01", "요리", 5), ...mk("2026-10-01", "수영", 15)];
assert.deepStrictEqual(suggestIO(half, 2026), { basis: "half", in: ["수영"], out: ["요리", "책"] });
assert.strictEqual(suggestIO(all, 2026).basis, "year"); // 상반기 저장이 없으면 전년과 비교
assert.deepStrictEqual(suggestIO(mk("2026-02-01", "책", 3), 2026), { basis: "", in: [], out: [] });
console.log("ok");
