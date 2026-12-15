// 한우리 안산단원 수업 플로우 메뉴얼
// 내용은 data/manual.json, 파일은 files/ 폴더에서 자동으로 읽어요.

const REPO = { owner: "mijini164-ui", name: "hanuri-class-flow", branch: "main" };
const GH = `https://github.com/${REPO.owner}/${REPO.name}`;
const FOLDER_DESC = {
  "수업안내": "단계별 수업 안내, 과정 소개",
  "업무계획": "연간·월간 업무 계획표",
  "양식": "수업계획서, 피드백, 상담 기록 등 양식",
  "수업자료": "독서퀴즈, 어휘퀴즈, 숙제 등 수업 자료"
};

let fileSet = null; // files/ 안에 실제로 있는 파일 경로들 (null이면 확인 불가)

const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const extOf = (p) => (p.split(".").pop() || "").toLowerCase();
const baseName = (p) => p.split("/").pop().replace(/\.[^.]+$/, "").replace(/_/g, " ");
const fileUrl = (p) => p.split("/").map(encodeURIComponent).join("/");

const SITE_NAMES = {};
function fileChip(path) {
  if (/^https?:\/\//.test(path)) {
    const name = SITE_NAMES[path] || path.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `<a class="file site" href="${esc(path)}" target="_blank" rel="noopener"><span class="ext link">🔗</span>${esc(name)}</a>`;
  }
  const ext = extOf(path);
  const exists = fileSet === null || fileSet.has(path);
  if (!exists) {
    return `<span class="file missing" title="자료실에 '${esc(path.replace(/^files\//, ""))}' 파일을 올리면 연결돼요"><span class="ext">${esc(ext)}</span>${esc(baseName(path))} · 준비 중</span>`;
  }
  return `<a class="file" href="${fileUrl(path)}" target="_blank" rel="noopener"><span class="ext ${esc(ext)}">${esc(ext)}</span>${esc(baseName(path))}</a>`;
}
const fileList = (arr) => (arr && arr.length ? `<div class="files">${arr.map(fileChip).join("")}</div>` : "");

/* ---------- 수업 순서 ---------- */
function renderFlow(d) {
  const steps = d.lesson.map((s) => `
    <li><div class="card">
      <div class="step-head"><strong>${esc(s.step)}</strong><span class="when">${esc(s.when)}</span>${s.draft ? '<span class="draft">초안 · 수정 예정</span>' : ""}</div>
      <ul class="todo">${s.todo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>
      ${fileList(s.files)}
    </div></li>`).join("");

  const rows = d.stages.map((s) => `
    <tr>
      <td class="name">${esc(s.name)}${s.note ? `<span class="note">${esc(s.note)}</span>` : ""}</td>
      <td>${esc(s.target)}</td><td>${esc(s.period)}</td>
      ${s.lessons.map((l) => `<td>${esc(l)}</td>`).join("")}
    </tr>`).join("");

  $("#flow").innerHTML = `
    <h2>수업 순서</h2>
    <p class="lead">${esc(d.intro)}</p>
    <h3>한 차시 수업 흐름</h3>
    <ol class="steps">${steps}</ol>
    <h3>단계별 차시 구성 (2027)</h3>
    <div class="table-scroll"><table class="stage-table">
      <thead><tr><th>과정</th><th>대상</th><th>기간</th><th>1차시</th><th>2차시</th><th>3차시</th><th>4차시</th></tr></thead>
      <tbody>${rows}</tbody>
    </table></div>
    <div class="related"><strong>관련 파일</strong>${fileList(d.stageFiles)}</div>`;
}

/* ---------- 월간 운영 ---------- */
function dayMatches(dayText, today) {
  const m = dayText.match(/^(\d+)(?:~(\d+))?일/);
  if (!m) return false;
  const a = +m[1], b = m[2] ? +m[2] : a;
  return today >= a && today <= b;
}
function renderMonthly(d) {
  const today = new Date().getDate();
  const weeks = d.weeks.map((w) => `
    <div class="card week">
      <h4>${esc(w.week)}</h4>
      ${w.items.map((it) => `
        <div class="item ${dayMatches(it.day, today) ? "today" : ""}">
          <span class="day">${esc(it.day)}</span><span class="task">${esc(it.task)}</span>
          ${it.detail ? `<div class="detail">${esc(it.detail)}</div>` : ""}
          ${fileList(it.files)}
        </div>`).join("")}
    </div>`).join("");

  $("#monthly").innerHTML = `
    <h2>월간 운영</h2>
    <p class="lead">${esc(d.intro)}</p>
    <div class="grid weeks">${weeks}</div>
    <h3>${esc(d.weekly.title)}</h3>
    <div class="card"><ul class="todo">${d.weekly.items.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div>
    <div class="related"><strong>관련 파일</strong>${fileList(d.files)}</div>`;
}

/* ---------- 1년 운영 ---------- */
function renderYearly(d) {
  const nowM = new Date().getMonth() + 1;
  const cards = d.months.map((m) => `
    <div class="card month ${m.m === nowM ? "now" : ""}">
      <div class="mnum">${m.m}월</div>
      <div>${esc(m.task)}</div>
      ${m.event ? `<span class="event">${esc(m.event)}</span>` : ""}
      ${fileList(m.files)}
    </div>`).join("");
  $("#yearly").innerHTML = `
    <h2>1년 운영</h2>
    <p class="lead">${esc(d.intro)}</p>
    <div class="grid three">${cards}</div>
    <div class="related"><strong>관련 파일</strong>${fileList(d.files)}</div>`;
}

/* ---------- 활용 사이트 ---------- */
function renderSites(sites) {
  const cards = sites.map((s) => `
    <div class="card site-card">
      <h4><span class="site-icon">${esc(s.icon || "🔗")}</span>${esc(s.name)}</h4>
      <p>${esc(s.what)}</p>
      <div class="site-when"><strong>언제 쓰나요?</strong><ul class="todo">${s.when.map((w) => `<li>${esc(w)}</li>`).join("")}</ul></div>
      <a class="btn" href="${esc(s.url)}" target="_blank" rel="noopener">사이트 열기</a>
      <span class="notice site-url">${esc(s.url.replace(/^https?:\/\//, ""))}</span>
    </div>`).join("");
  $("#sites").innerHTML = `
    <h2>활용 사이트</h2>
    <p class="lead">수업과 운영에 함께 쓰는 사이트예요. 각 탭의 할 일 옆에도 🔗 로 연결해 두었어요.</p>
    <div class="grid two">${cards}</div>`;
}

/* ---------- 자료실 ---------- */
function renderLibrary() {
  const groups = {};
  Object.keys(FOLDER_DESC).forEach((f) => (groups[f] = []));
  if (fileSet) {
    [...fileSet].sort().forEach((p) => {
      const parts = p.split("/");
      const folder = parts.length > 2 ? parts[1] : "기타";
      (groups[folder] = groups[folder] || []).push(p);
    });
  }
  const cards = Object.entries(groups).map(([folder, list]) => `
    <div class="card lib-folder">
      <h4><span>📁 ${esc(folder)}</span><a class="btn ghost" href="${GH}/upload/${REPO.branch}/files/${encodeURIComponent(folder)}" target="_blank" rel="noopener">파일 올리기</a></h4>
      ${FOLDER_DESC[folder] ? `<p class="notice" style="margin:0 0 8px">${esc(FOLDER_DESC[folder])}</p>` : ""}
      ${list.length ? `<ul>${list.map((p) => `<li>${fileChip(p)}<a class="notice" href="${GH}/blob/${REPO.branch}/${fileUrl(p)}" target="_blank" rel="noopener">바꾸기·삭제</a></li>`).join("")}</ul>`
                    : `<p class="empty">${fileSet ? "아직 파일이 없어요." : "파일 목록을 불러오지 못했어요. 잠시 후 새로고침해 주세요."}</p>`}
    </div>`).join("");

  $("#library").innerHTML = `
    <h2>자료실</h2>
    <p class="lead">수업에 필요한 파일을 모아 둔 곳이에요. 파일 이름을 누르면 열리거나 내려받아져요.</p>
    <div class="grid two">${cards}</div>
    <h3>파일 올리는 방법 (원장님용)</h3>
    <div class="card howto">
      <ol>
        <li>폴더 카드의 <b>파일 올리기</b>를 누르고 GitHub에 로그인해요.</li>
        <li>파일을 끌어다 놓고 아래 초록색 <b>Commit changes</b>를 눌러요.</li>
        <li>1~2분 뒤 새로고침하면 자료실과 각 탭의 "준비 중" 표시가 파일 링크로 바뀌어요.</li>
        <li>파일을 새 버전으로 바꿀 때는 <b>같은 이름</b>으로 다시 올리면 돼요. 연결된 링크는 그대로 유지돼요.</li>
      </ol>
      <p class="notice">"준비 중"으로 보이는 파일은 그 이름 그대로 해당 폴더에 올리면 자동으로 연결돼요. 예) 양식 폴더에 <code>수업계획서.hwp</code></p>
    </div>`;
}

/* ---------- 파일 목록 불러오기 ---------- */
async function loadFiles() {
  const KEY = "hanuri-files-v1";
  try {
    const cached = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (cached && Date.now() - cached.t < 2 * 60 * 1000) return new Set(cached.files);
  } catch (e) {}
  try {
    const r = await fetch(`https://api.github.com/repos/${REPO.owner}/${REPO.name}/git/trees/${REPO.branch}?recursive=1`);
    if (!r.ok) throw new Error(r.status);
    const j = await r.json();
    const files = j.tree
      .filter((t) => t.type === "blob" && t.path.startsWith("files/") && !/(^|\/)(\.gitkeep|README\.md)$/.test(t.path))
      .map((t) => t.path);
    sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), files }));
    return new Set(files);
  } catch (e) {
    console.warn("파일 목록을 불러오지 못했어요", e);
    return null;
  }
}

/* ---------- 탭 ---------- */
function showTab(id) {
  document.querySelectorAll(".panel").forEach((p) => p.classList.toggle("on", p.id === id));
  document.querySelectorAll(".tabs button").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === id));
}
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => { history.replaceState(null, "", "#" + b.dataset.tab); showTab(b.dataset.tab); }));

async function main() {
  const tab = (location.hash || "#flow").slice(1);
  showTab(["flow", "monthly", "yearly", "sites", "library"].includes(tab) ? tab : "flow");
  const [data, files] = await Promise.all([fetch("data/manual.json", { cache: "no-cache" }).then((r) => r.json()), loadFiles()]);
  fileSet = files;
  $("#title").textContent = data.info.title;
  $("#subtitle").textContent = data.info.subtitle;
  $("#contact").textContent = data.info.contact;
  $("#updated").textContent = "최종 수정 " + data.info.updated;
  document.title = data.info.title;
  (data.sites || []).forEach((x) => (SITE_NAMES[x.url] = x.name));
  renderFlow(data.flow);
  renderMonthly(data.monthly);
  renderYearly(data.yearly);
  renderSites(data.sites || []);
  renderLibrary();
}
main();
