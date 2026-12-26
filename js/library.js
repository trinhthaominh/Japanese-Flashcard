"use strict";
const importBtn = () => btn(icon("upload") + "Nhập CSV", "importPage()");
function books() {
  return state.decks
    .map((d, i) => {
      let c = counts(d);
      return btn(
        `<span class="cover">${coverSticker(d.cover)}</span><span class="grow"><strong>${esc(d.name)}</strong><small>${c.total} thẻ · ${c.seen} đã xem</small></span><span class="progress grow"><small>Đã nhớ ${c.known} / ${c.total}</small>${meter(c.known, c.total)}</span><span class="push">${icon("next")}</span>`,
        `detail(${i})`,
        "book",
      );
    })
    .join("");
}
function queue(type) {
  return state.decks.flatMap((d, i) =>
    Object.keys(d.progress)
      .filter((id) =>
        type === "star"
          ? d.progress[id].star
          : d.progress[id].due <= Date.now(),
      )
      .map((id) => [i, id]),
  );
}
function home() {
  let n = state.days[dateKey()] || 0,
    l = L(),
    s = streak();
  let tile = (art, title, sub, fn) =>
    btn(
      art +
        `<span><strong>${title}</strong><small>${sub}</small></span><span class="push">${icon("next")}</span>`,
      fn,
      "tile",
    );
  view(
    "home",
    `<section><div class="hero">${art}<div class="jp kicker">こんにちは！</div><h1>Hôm nay học gì?</h1>
 <p>${s ? s + " ngày liên tiếp · " + n + " lượt ôn hôm nay" : "Mỗi ngày một chút, tiếng Nhật tiến bộ hơn."}</p>
 <div class="actions">${l ? btn(icon("play") + "Tiếp tục bài học", "resume()", "primary") : ""}${btn(icon("plus") + "Tạo bài học mới", "setup()", l ? "" : "primary")}</div></div>
 <div class="tiles">${tile(`<span class="ring" style="--p:${Math.min(100, percent(n, state.goal))}%"><span>${Math.min(100, percent(n, state.goal))}%</span></span>`, "Mục tiêu", n + " / " + state.goal + " lượt ôn", "stats()")}
 ${tile('<span class="badge">' + icon("review") + "</span>", "Ôn hôm nay", queue("due").length + " thẻ đến hạn", "quick('due')")}
 ${tile('<span class="badge gold">' + icon("star") + "</span>", "Đã đánh dấu", queue("star").length + " thẻ", "quick('star')")}</div>
 <div class="row"><h2>Thư viện của tôi</h2>${importBtn()}</div></section>${books()}
 ${state.decks.length === 1 && !state.decks[0].custom ? '<p class="sub"></p>' : ""}`,
    true,
  );
}
function library() {
  view(
    "book",
    `<div class="row"><h2>Thư viện</h2>${importBtn()}</div>${books()}`,
    true,
  );
}
function detail(i) {
  state.active = i;
  save();
  let d = D(),
    c = counts(d);
  view(
    "book",
    heading(d.name, "library()") +
      `<div class="panel stack"><div>${c.total} thẻ · ${c.seen} đã xem · ${c.known} đã nhớ ${meter(c.known, c.total)}</div>
 <div class="actions">${btn("Tạo bài học mới", "setup()", "primary")}${btn("Đổi tên", "renameDeck()")}${btn("Xóa bộ từ", "removeDeck()", "red")}</div></div>` +
      listUI(),
  );
}
async function renameDeck() {
  let n = await openDialog({
    title: "Đổi tên bộ từ",
    input: D().name,
    ok: "Lưu",
  });
  if (n?.trim()) {
    D().name = n.trim();
    save();
    detail(state.active);
    toast("Đã đổi tên bộ từ");
  }
}
async function removeDeck() {
  if (L()?.refs.some((a) => a[0] === state.active))
    return openDialog({
      title: "Chưa thể xóa",
      message:
        "Bộ từ đang được sử dụng. Hãy kết thúc bài trong Cài đặt trước khi xóa.",
      ok: "Đã hiểu",
      cancel: "",
    });
  if (
    !(await openDialog({
      title: "Xóa bộ từ?",
      message: "Bộ “" + D().name + "” và toàn bộ tiến độ của bộ sẽ bị xóa.",
      ok: "Xóa",
      danger: true,
    }))
  )
    return;
  if (L()) for (let a of L().refs) if (a[0] > state.active) a[0]--;
  state.decks.splice(state.active, 1);
  state.active = 0;
  if (!D()) state.decks.push(defaultDeck());
  save();
  library();
  toast("Đã xóa bộ từ");
}
