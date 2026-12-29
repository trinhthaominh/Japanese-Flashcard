"use strict";
function study(ids) {
  Object.assign(L(), {
    ids,
    index: 0,
    flip: false,
    step: "card",
    quiz: null,
    rated: {},
  });
  showCard();
}
const lookup = new WeakMap();
function wordAt(i, l = L(), s = state) {
  let [di, id] = l.refs[i],
    d = s.decks[di];
  if (!lookup.has(d)) lookup.set(d, new Map(d.rows.map((w) => [w[0], w])));
  let row = lookup.get(d).get(id);
  if (row) return row;
  let parent = d.rows.find((w) => pair(w) && w[0].split("-").includes(id));
  return parent && splitRows(d, parent)?.find((w) => w[0] === id);
}
const current = () => wordAt(L().ids[L().index]);
function record(i) {
  let [di, id] = L().refs[i];
  return (state.decks[di].progress[id] ??= {});
}
function resume() {
  let step = L().step;
  if (step === "quiz") ask();
  else if (step === "result") result();
  else if (step === "done") finished();
  else showCard();
}
function toggleStar() {
  let p = record(L().ids[L().index]);
  p.star = !p.star;
  showCard(false);
}
function flip() {
  L().flip = !L().flip;
  showCard(false);
}
function move(by) {
  let l = L();
  if (l.index + by === l.ids.length) return finished();
  l.index = Math.max(0, l.index + by);
  l.flip = false;
  showCard();
}
// Only an explicit rating schedules review. Turning a card over marks it seen.
function rate(grade) {
  let l = L(),
    id = l.ids[l.index],
    p = record(id);
  if (!l.flip || l.rated[id]) return;
  p.level =
    grade === 1 ? 0 : Math.min(6, (p.level || 0) + (grade === 3 ? 1 : 0));
  p.grade = grade;
  p.due =
    Date.now() +
    (grade === 1
      ? 600000
      : 86400000 * (grade === 2 ? 1 : [1, 3, 7, 14, 30, 60][p.level - 1]));
  l.rated[id] = grade;
  log(current(), grade);
  move(1);
}
function showCard(autoplay = true) {
  let l = L(),
    id = l.ids[l.index],
    p = record(id),
    w = current(),
    m = l.mode,
    f = l.flip;
  if (m === 4 && !voice()) {
    m = 0;
  }
  if (f) p.seen = true;
  save();
  let word = `<strong lang="ja" class="word jp">${esc(w[1])}</strong>`,
    read = `<span lang="ja" class="red big jp">${esc(w[2])}</span>`,
    meaning = `<span class="big">${esc(w[3])}</span>`;
  let face = f
    ? word + (m === 2 ? "" : read) + (m === 1 ? "" : meaning)
    : [
        word,
        word,
        word + read,
        meaning,
        '<span class="big">Nghe và đoán từ</span>',
      ][m];
  let example = (t) =>
    esc(t)
      .split(esc(w[1]))
      .join('<b class="red">' + esc(w[1]) + "</b>");
  let ex = w[4] || "",
    first = ex.split(/\n| \/ /)[0];
  view(
    "card",
    `<div class="row">${btn(icon("back"), "home()", "flat", 'aria-label="Trang chủ"')}<b class="grow">${esc(state.decks[l.refs[id][0]].name)}</b>${l.index + 1} / ${l.ids.length} ${btn(icon("list"), "lessonList()", "flat", 'aria-label="Danh sách"')}</div>
 ${meter(l.index + 1, l.ids.length)}
 <section id="card" class="panel card" onclick="if(!event.target.closest('button,details'))flip()"><div class="row">${sticker(parseInt(w[0]))}<b class="stamp">${w[0]}</b><div class="actions">${btn(icon("sound"), "speak()", "flat", 'aria-label="Phát âm" ' + (voice() ? "" : "disabled"))}${btn(icon("star", p.star), "toggleStar()", "flat " + (p.star ? "red" : ""), 'aria-label="Đánh dấu"')}</div></div>
 <div class="face">${face}${f && first ? `<div class="example jp" lang="ja">${example(first)}</div>` : ""}</div>
 ${
   f && (ex !== first || w.slice(5).some(Boolean))
     ? `<details><summary>Ví dụ và từ liên quan</summary><div style="white-space:pre-line">${example(ex)}</div>${w
         .slice(5)
         .map((x, i) =>
           x ? "<p>" + fields[i + 5] + " · " + esc(x) + "</p>" : "",
         )
         .join("")}</details>`
     : ""
 }
 <small class="center">${f ? (l.rated[id] ? "Đã đánh giá · " + ["", "Chưa nhớ", "Khó", "Đã nhớ"][l.rated[id]] : "") : "Chạm để lật thẻ"}</small></section>
 <div class="actions equal">${btn("← Trước", "move(-1)", "", l.index ? "" : "disabled")}${btn(f ? "Ẩn" : "Lật", "flip()", "primary")}${btn(l.index === l.ids.length - 1 ? "Kết thúc" : "Sau →", "move(1)")}</div>
 <div class="actions equal">${["Chưa nhớ", "Khó", "Đã nhớ"].map((x, i) => btn(x, `rate(${i + 1})`, ["red", "", "good"][i], !f || l.rated[id] ? "disabled" : "")).join("")}</div>
 ${btn("Luyện tập", "quizSetup()", "flat red")}`,
  );
  let x, y;
  $("card").ontouchstart = (e) => {
    x = e.touches[0].clientX;
    y = e.touches[0].clientY;
  };
  $("card").ontouchend = (e) => {
    let dx = e.changedTouches[0].clientX - x;
    if (
      Math.abs(dx) > 55 &&
      Math.abs(dx) > Math.abs(e.changedTouches[0].clientY - y)
    )
      move(dx < 0 ? 1 : -1);
  };
  if (m === 4 && !f && autoplay) speak();
}
document.onkeydown = (e) => {
  if (page !== "card" || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
  if (e.key === " ") {
    e.preventDefault();
    flip();
  } else if (e.key === "ArrowLeft") move(-1);
  else if (e.key === "ArrowRight") move(1);
  else if (/^[123]$/.test(e.key)) rate(+e.key);
};
function listUI() {
  queueMicrotask(renderList);
  return `<section class="panel stack"><input id="search" placeholder="Tìm từ, cách đọc, nghĩa…" oninput="renderList()"><div class="actions">${check("hr", "Ẩn cách đọc", false, "renderList()")}${check("hm", "Ẩn nghĩa", false, "renderList()")}</div><div id="rows"></div></section>`;
}
function lessonList() {
  view("list", heading("Danh sách thẻ", "resume()") + listUI());
}
function renderList() {
  let lesson = page === "list",
    q = $("search").value.toLowerCase();
  $("rows").innerHTML =
    (lesson ? L().ids.map((i) => wordAt(i)) : words())
      .map((w, i) =>
        w.join(" ").toLowerCase().includes(q)
          ? `<div class="row entry"><small>${w[0]}</small><b class="grow jp big">${esc(w[1])}</b><span class="grow"><span class="red">${$("hr").checked ? "" : esc(w[2])}</span><br>${$("hm").checked ? "" : esc(w[3])}</span>${lesson ? btn(icon("next"), `L().index=${i};L().flip=false;showCard()`, "flat", 'aria-label="Mở thẻ"') : ""}</div>`
          : "",
      )
      .join("") || "Không có kết quả.";
}
function endBtns() {
  let l = L(),
    n = Math.min(l.size, l.refs.length - l.offset - l.size);
  return (
    (l.ids !== l.base && l.ids.length !== l.base.length
      ? btn("Học lại nhóm ban đầu", "study(L().base)")
      : "") +
    (n > 0
      ? btn("Học " + n + " thẻ tiếp theo", "L().offset+=L().size;batch()")
      : "") +
    btn("Về trang chủ", "home()", "flat")
  );
}
// A card counts as memorised when its latest rating is "Đã nhớ" (grade 3), the same rule the library uses.
function finished() {
  let l = L();
  l.step = "done";
  save();
  let total = l.ids.length,
    known = l.ids.filter((id) => record(id).grade === 3).length,
    today = new Date().toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }),
    [a, b, c, d, e] = shuffle([...Array(stickerCount).keys()]),
    box = (n, count, label) =>
      `<div>${sticker(n)}<b>${count}</b><span>${label}</span></div>`;
  view(
    "done",
    heading("Kết thúc lượt học") +
      `<section class="panel stack done"><div class="cheer">${[a, b, c].map((n) => sticker(n)).join("")}</div>
 <h2 class="jp red">お疲れさま！</h2><span class="today">${today}</span>
 <div class="score">${box(d, known, "từ đã thuộc")}${box(e, total - known, "từ chưa thuộc")}</div>
 <small>Tổng cộng ${total} thẻ trong lượt này</small>
 ${btn("Luyện tập", "quizSetup()", "primary")}${btn("Học lại", "study(L().ids)")}${endBtns()}</section>`,
  );
}
