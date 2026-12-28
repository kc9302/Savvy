// 기간 선택과 두 해 비교 계산 확인. 사용법: node tools/test-period.js
const fs = require("fs"), path = require("path"), assert = require("assert");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const code = html.split("/* ---------- 기간 ---------- */")[1].split("/* ---------- 기간 끝 ---------- */")[0];
const { periodOptions, cardYear, yearDiff, suggestIO, ioTitle, typeOf, recentRise, surprises, hoursOf, NOUN, IAM, EMO } = new Function(code + ";return {periodOptions,cardYear,yearDiff,suggestIO,ioTitle,typeOf,recentRise,surprises,hoursOf,NOUN,IAM,EMO}")();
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
const now = ts("2026-12-28"), io = (l, p) => { const r = suggestIO(l, p, now); return [r.why, r.in, r.out]; };
assert.deepStrictEqual(io(half, "2026"), ["2026년 상반기보다 하반기에", ["수영"], ["요리", "책"]]);
assert.deepStrictEqual(io(all, "2026"), ["2025년보다 2026년에", ["수영"], ["요리", "여행"]]); // 상반기 저장이 없으면 전년과 비교
assert.deepStrictEqual(io(all, ""), ["그 전보다 최근 1년에", ["수영"], ["요리", "여행"]]);
assert.strictEqual(io(half, "")[0], "저장한 기간의 앞쪽보다 뒤쪽에"); // 1년 치만 가져온 경우
const q = [...mk("2026-08-15", "책", 12), ...mk("2026-11-15", "요리", 12)];
assert.deepStrictEqual(io(q, "3m"), ["직전 3개월보다", ["요리"], ["책"]]);
assert.deepStrictEqual(io(mk("2026-02-01", "책", 3), "2026"), ["", [], []]);
assert.deepStrictEqual(["2026-12-28", "2027-01-05", "2027-06-01"].map(d => ioTitle("", ts(d))), ["나의 2027 In & Out", "나의 2027 In & Out", "나의 In & Out"]);
assert.strictEqual(ioTitle("2025", now), "2025년 나의 In & Out");
const at = (d, h, cat, n) => Array.from({ length: n }, (_, i) => ({ date: d, ts: new Date(d + "T" + String(h).padStart(2, "0") + ":10:00").getTime() / 1000 + i, cat }));
const night = [...at("2026-10-01", 23, "맛집", 20), ...at("2026-11-01", 0, "요리", 10)];
assert.strictEqual(typeOf(night).name, "한밤에 몰아 담는 맛집 탐험가");
assert.strictEqual(typeOf(night, "요리").noun, "집밥 연구가"); // 직접 고른 주제
assert.strictEqual(typeOf([]), null);
assert.strictEqual(typeOf(at("2026-10-01", 9, "책", 3)).name, "책장 수집가"); // 저장이 적으면 시간대와 습관을 말하지 않는다
assert.strictEqual(hoursOf(Array.from({ length: 30 }, (_, i) => ({ ts: i * 86400 + 86400 }))), null); // 시각이 없는 자료
assert.strictEqual(recentRise([...at("2026-01-01", 9, "책", 20), ...at("2026-11-01", 9, "수영", 20)]).up.c, "수영");
assert.deepStrictEqual(surprises(night).map(x => x[1]), ["밤 11시", "2026년 10월 1일"]);
const eat = at("2026-10-01", 23, "맛집", 20).map(x => ({ ...x, tags: ["서울"] })), was = [...at("2025-01-01", 9, "책", 19), ...at("2025-01-02", 9, "맛집", 1)];
const found = typeOf(eat, "", was);
assert.strictEqual(found.hook, "Apparently, I'm a foodie. 🍜");
for (const c of Object.keys(NOUN)) assert.ok(IAM[c] && EMO[c], c); // 새 주제를 넣으면 영어 단어와 이모지도 정한다
assert.deepStrictEqual(found.ev.slice(0, 2), ["그 전엔 저장의 5%, 지금은 100%", "그중에서도 서울에 끌려요 (20개)"]);
assert.strictEqual(found.grid[3][23], 20); // 2026-10-01은 목요일
assert.ok(!typeOf(at("2026-10-01", 23, "심리/마음", 20).map(x => ({ ...x, tags: ["자존감·불안"] }))).ev.join().includes("불안")); // 민감할 수 있는 태그는 카드에 쓰지 않는다
console.log("ok");
