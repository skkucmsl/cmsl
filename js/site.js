/* Shared header/footer + page renderers. Content lives in data.js. */
(function () {
  const S = window.SITE;
  const page = document.body.dataset.page;
  if (S.draft) document.body.classList.add("draft");
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const $ = sel => document.querySelector(sel);

  /* ---------- header / footer ---------- */
  const tabs = [["home", "Home", "index.html"], ["people", "People", "people.html"], ["research", "Research", "research.html"], ["facilities", "Facilities", "facilities.html"],
    ["publication", "Publication", "publication.html"], ["network", "Global Network", "network.html"], ["news", "Event & News", "news.html"]];
  $("#site-header").outerHTML = `
  <header class="site-header"><div class="wrap">
    <a class="brand" href="index.html"><img src="assets/img/cmsl-logo.png" alt="CMSL logo">
      <span class="t"><b>${esc(S.labEn)}</b><span>${esc(S.labKo)}<em> · Sungkyunkwan University</em></span></span></a>
    <button class="menu-btn" aria-label="menu" onclick="document.querySelector('.nav').classList.toggle('open')">☰</button>
    <ul class="nav">${tabs.map(([k, l, h]) => `<li><a href="${h}" class="${k === page ? "active" : ""}">${l}</a></li>`).join("")}</ul>
  </div></header>`;
  $("#site-footer").outerHTML = `
  <footer class="site-footer"><div class="wrap">
    <div><b>${esc(S.labEn)} (${S.labShort})</b><br>${esc(S.dept)}<br>${esc(S.address)}</div>
    <div>${S.room.startsWith("TODO") ? "" : esc(S.room) + "<br>"}${S.email.startsWith("TODO") ? "" : `<a href="mailto:${esc(S.email)}">${esc(S.email)}</a><br>`}
      © ${new Date().getFullYear()} ${S.labShort}, SKKU. All rights reserved.</div>
  </div></footer>`;

  const todo = msg => S.draft ? `<div class="todo">⚠ ${msg}</div>` : `<p style="color:var(--muted)">Coming soon.</p>`;
  const teamOf = id => window.TEAMS.find(t => t.id === id) || {};

  /* ---------- team card (hero + research) ---------- */
  const teamCard = t => `
    <div class="team" id="team-${t.id}" data-team="${t.id}">
      <h3><span class="dot c-${t.cls}"></span>${esc(t.name)}</h3>
      <p class="goal">${esc(t.goal)}</p>
      <div class="derive"><span class="ico c-${t.cls}">${window.TEAMS.indexOf(t) + 1}</span>
        <span>Derived from <b>${esc(t.part.name)}</b> — ${esc(t.part.items)}</span></div>
      <div class="tasks">${t.tasks.map(k => `
        <div class="task"><div class="pic"><img src="${k.img}" alt="${esc(k.t)}" loading="lazy"></div>
        <div class="cap"><b>${esc(k.t)}</b><span>${esc(k.d)}</span></div></div>`).join("")}</div>
    </div>`;
  const teamColor = { green: "#7cb342", am: "#e0883b", bsr: "#3d8fd1", battery: "#26a69a" };

  /* ---------- HOME ---------- */
  if (page === "home") {
    const map = $("#mob-map");
    map.insertAdjacentHTML("beforeend", window.TEAMS.map(teamCard).join(""));
    $("#mob-car").insertAdjacentHTML("beforeend", window.TEAMS.map((t, i) => `
      <a class="hot ${t.part.pos} h-${t.cls}" href="#team-${t.id}" data-team="${t.id}" style="left:${t.part.x}%;top:${t.part.y}%" aria-label="${i + 1}. ${esc(t.part.name)}: ${esc(t.name)}">
        <span class="pin"><i>${i + 1}</i></span><span class="lbl"><b>${i + 1}. ${esc(t.part.name)}</b><small>${esc(t.name.split(" (")[0])}</small></span></a>`).join(""));
    /* click a hotspot or badge -> scroll to that team's card and flash it */
    map.addEventListener("click", e => {
      const a = e.target.closest(".hot");
      if (!a) return;
      const id = a.dataset.team, card = document.getElementById("team-" + id);
      if (!card) return;
      e.preventDefault();
      card.scrollIntoView({ behavior: "smooth", block: "start" });
      history.replaceState(null, "", "#team-" + id);
      card.classList.remove("flash"); void card.offsetWidth; card.classList.add("flash");
    });
    const drawLinks = () => {
      const svg = $("#mob-links"), box = map.getBoundingClientRect();
            svg.setAttribute("viewBox", `0 0 ${box.width} ${box.height}`);
      svg.innerHTML = [...map.querySelectorAll(".team")].map(el => {
        const b = el.getBoundingClientRect(), hp = map.querySelector(`.hot[data-team="${el.dataset.team}"] .pin`).getBoundingClientRect();
        const sx = hp.left + hp.width / 2 - box.left, sy = hp.top + hp.height / 2 - box.top;
        const tx = b.left + b.width / 2 - box.left, ty = b.top - box.top;
        const my = (sy + ty) / 2 + 20, col = teamColor[el.dataset.team];
        const d = `M${sx},${sy} C${sx},${my} ${tx},${my} ${tx},${ty}`;
        return `<path d="${d}" fill="none" stroke="${col}" stroke-opacity=".22" stroke-width="7" stroke-linecap="round"/>
          <path d="${d}" fill="none" stroke="${col}" stroke-width="2.5" class="flow"/>
          <circle cx="${tx}" cy="${ty}" r="6" fill="${col}"/>`;
      }).join("");
    };
    window.addEventListener("resize", drawLinks);
    window.addEventListener("load", drawLinks);
    drawLinks();
    /* applications section: teams → EV / UAM / Robotics / Data centers */
    if (window.APPS && $("#apps-diagram")) {
      const ad = $("#apps-diagram"), asvg = $("#apps-links");
      const TEAM_ICON = {
        bsr: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3"/></svg>',
        green: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l8-8"/></svg>',
        battery: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 10.5v3M10 9.5l-2 3h4l-2 3"/></svg>',
        am: '<svg viewBox="0 0 24 24"><path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>'};

      $("#apps-teams").innerHTML = window.TEAMS.map((t, i) =>
        `<a class="at" data-t="${t.id}" href="#team-${t.id}"><i>${i + 1}</i>${esc(t.name.split(" (")[0])}</a>`).join("");
      $("#apps-cards").innerHTML = window.APPS.map(a => `
        <div class="ac" data-a="${a.id}"><div class="ph"><img src="${a.img}" alt="${esc(a.name)}" loading="lazy"></div><div class="acb">
          <h3>${esc(a.name)}</h3><span class="sub">${esc(a.sub)}</span>
          <ul>${a.items.map(x => `<li class="${x.team}"><span class="ti">${TEAM_ICON[x.team] || ""}</span>${esc(x.text)}</li>`).join("")}</ul></div></div>`).join("");
      const drawApps = () => {
        const b = ad.getBoundingClientRect();
        asvg.setAttribute("viewBox", `0 0 ${b.width} ${b.height}`);
        asvg.innerHTML = window.APPS.map(a => {
          const ac = ad.querySelector(`.ac[data-a="${a.id}"]`).getBoundingClientRect(), n = a.items.length;
          return a.items.map((x, k) => {
            const at = ad.querySelector(`.at[data-t="${x.team}"]`);
            if (!at) return "";
            const r = at.getBoundingClientRect(), col = teamColor[x.team];
            const sx = r.left + r.width / 2 - b.left, sy = r.bottom - b.top;
            const tx = ac.left + ac.width * (k + 1) / (n + 1) - b.left, ty = ac.top - b.top, my = (sy + ty) / 2;
            const d = `M${sx},${sy} C${sx},${my} ${tx},${my} ${tx},${ty}`;
            return `<path d="${d}" fill="none" stroke="${col}" stroke-width="2" stroke-opacity=".6"/><circle cx="${tx}" cy="${ty}" r="4.5" fill="${col}"/>`;
          }).join("");
        }).join("");
      };
      window.addEventListener("resize", drawApps);
      window.addEventListener("load", drawApps);
      drawApps();
    }
    $("#home-news").innerHTML = window.NEWS.slice(0, 3).map(n => `
      <div class="news-item"><div class="d">${esc(n.date)}${n.img ? `<a class="nthumb" href="${n.link || "news.html"}"${n.link ? ' target="_blank" rel="noopener"' : ""}><img src="${n.img}" alt="" loading="lazy"></a>` : ""}</div><div><h3>${n.link ? `<a href="${n.link}" target="_blank" rel="noopener">${esc(n.title)}</a>` : esc(n.title)}</h3><p>${esc(n.body)}</p></div></div>`).join("");
  }

  /* ---------- PEOPLE ---------- */
  if (page === "people") {
    const P = window.PI;
    const rows = a => a.map(([y, t]) => `<tr><td class="yr">${esc(y)}</td><td>${esc(t)}</td></tr>`).join("");
    $("#pi").innerHTML = `
      <div class="pi">
        <div class="photo"><img src="${P.photo}" alt="Prof. ${esc(P.name)}"></div>
        <div><h2>${P.scopus ? `<a class="pi-link" href="${P.scopus}" target="_blank" rel="noopener" title="Scopus author profile">Prof. ${esc(P.name)}</a>` : `Prof. ${esc(P.name)}`} <span style="color:var(--muted);font-weight:500">(${esc(P.nameKo)})</span></h2>
          <div class="role">${esc(P.title)}<br>${esc(P.sub)}</div>
          ${P.scopus ? `<p class="pi-scopus"><a href="${P.scopus}" target="_blank" rel="noopener">Scopus profile ↗</a></p>` : ""}
          ${S.draft ? todo("교수님 이메일·연구실 위치·전화번호를 data.js 의 PI 항목에 입력하세요.") : ""}
          ${P.email !== "TODO" ? `<p>✉ <a href="mailto:${esc(P.email)}">${esc(P.email)}</a></p>` : ""}
          <h3>Research Interests</h3><ul class="dots">${P.interests.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
          <h3 style="margin-top:28px">Education</h3><table class="tbl">${rows(P.education)}</table>
        </div></div>
      <div class="grid g2" style="margin-top:40px">
        <div><h3>Professional Activities</h3><table class="tbl">${rows(P.positions)}</table></div>
        <div><h3>Awards & Honors</h3><table class="tbl">${rows(P.awards)}</table></div>
      </div>`;
    const order = ["Post-doc Researcher", "Student", "Part-time Student", "Staff"];
    const M = window.MEMBERS;
    $("#members").innerHTML = M.length ? order.filter(g => M.some(m => m.group === g)).map(g => `
      <h3 class="yr-h">${g === "Student" ? "Students" : g === "Part-time Student" ? "Part-time Students" : g}</h3><div class="grid g4 members-grid">${M.filter(m => m.group === g).map(m => `
        <div class="card member"><div class="avatar">${m.photo ? `<img src="${m.photo}" alt="${esc(m.name)}" loading="lazy">` : esc(m.name[0])}</div>
          <h3>${esc(m.name)}</h3>${m.role ? `<div class="deg">${esc(m.role)}</div>` : ""}
          ${m.org ? `<p class="org">${esc(m.org)}</p>` : ""}
          ${m.interest ? `<p>${esc(m.interest)}</p>` : ""}
          ${m.email ? `<p class="ct">✉ <a href="mailto:${esc(m.email)}">${esc(m.email)}</a></p>` : ""}
          ${m.phone ? `<p class="ct">☎ ${esc(m.phone)}</p>` : ""}</div>`).join("")}</div>`).join("")
      : todo("기존 홈페이지 People 탭의 구성원 목록(이름·과정·이메일·연구분야·사진)을 data.js 의 MEMBERS 에 옮겨 주세요.");
    const A = window.ALUMNI, ys = [...new Set(A.map(a => a.year))];
    const UG = A.filter(a => a.year == null);
    $("#alumni").innerHTML = A.length ? `<div class="alumni">${ys.filter(y => y != null).map(y => `
      <div class="al-year"><div class="al-y">${y}</div><ul>${A.filter(a => a.year === y).map(a => `
        <li><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></li>`).join("")}</ul></div>`).join("")}
      ${UG.length ? `<div class="al-year al-ug"><div class="al-y">Undergraduates</div><ul>${UG.map(a => `<li><b>${esc(a.name)}</b></li>`).join("")}</ul></div>` : ""}</div>`
      : todo("기존 홈페이지의 Alumni 목록을 data.js 의 ALUMNI 에 옮겨 주세요.");
  }

  /* ---------- RESEARCH ---------- */
  if (page === "research") {
    $("#teams").innerHTML = window.TEAMS.map(teamCard).join("");
    $("#themes").innerHTML = window.THEMES.map(th => {
      const t = teamOf(th.team);
      return `<div class="theme" id="theme-${th.no}">
        <div class="fig"><img src="${th.img}" alt="${esc(th.title)}" loading="lazy"></div>
        <div><div class="num">THEME ${th.no}</div><span class="tag t-${t.cls}">${esc(t.name)}</span>
          <h3>${esc(th.title)}</h3><p>${esc(th.desc)}</p>
          <ul class="dots">${th.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
          <div class="refs">📄 ${esc(th.refs)}</div></div></div>`;
    }).join("");
  }

  /* ---------- FACILITIES: 3D viewer + room cards ---------- */
  if (page === "facilities" && window.FACILITIES) {
    const F = window.FACILITIES, fr = $("#fac-frame"), full = $("#fac-full");
    const pick = id => {
      fr.src = "facilities/lab3d.html?embed#" + id; full.href = fr.src;
    };
    $("#fac-rooms").innerHTML = F.map(f => `
      <div class="card fac-card"><div class="body"><span class="fac-no">${esc(f.room)}</span><h3>${esc(f.name)}</h3>
      <ul class="dots">${f.equip.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
      <button class="chip" data-fac="${f.id}">View in 3D ↑</button></div></div>`).join("");
    document.querySelectorAll("[data-fac]").forEach(b => b.onclick = () => { pick(b.dataset.fac); if (b.closest(".fac-card")) $(".fac-view").scrollIntoView({ behavior: "smooth", block: "center" }); });
  }

  /* ---------- PUBLICATION ---------- */
  if (page === "publication") {
    let type = "journal", q = "";
    const draw = () => {
      if (type === "award") {
        const A = (window.AWARDS || []).filter(a => !q || JSON.stringify(a).toLowerCase().includes(q));
        $("#pub-count").textContent = (window.AWARDS || []).length + " items";
        const ys = [...new Set(A.map(a => a.date.slice(0, 4)))];
        $("#pubs").innerHTML = A.length ? ys.map(y => `<h3 class="yr-h">${y}</h3><ol class="pubs awards">${A.filter(a => a.date.startsWith(y)).map(a => `
          <li><span class="aw-name">🏆 ${esc(a.award)}</span>
          ${a.title ? `<span class="ttl">${esc(a.title)}</span>` : ""}
          <div class="au"><b>${esc(a.who)}</b></div>
          <div>${a.conf ? `<span class="ven">${esc(a.conf)}</span> · ` : ""}${esc(a.date)}</div></li>`).join("")}</ol>`).join("")
          : `<p style="color:var(--muted)">No entries yet.</p>`;
        return;
      }
      $("#pub-count").textContent = window.PUBS.filter(p => p.type === type).length + " items";
      const list = window.PUBS.filter(p => p.type === type && (!q || JSON.stringify(p).toLowerCase().includes(q)))
        .sort((a, b) => b.year - a.year);
      const years = [...new Set(list.map(p => p.year))];
      /* bold one person per paper: a lab member (People or Alumni) as 1st author, else as 2nd (co-first) author, else Prof. Suhr */
      const nk = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/^(Dr\.|Professor)\s+/, "").toLowerCase().replace(/[^a-z]/g, "");
      const lab = new Set([...(window.MEMBERS || []), ...(window.ALUMNI || [])].map(m => nk(m.name)));
      const hl = a => { const au = a.split(", "); let k = lab.has(nk(au[0])) ? 0 : (au[1] && lab.has(nk(au[1])) ? 1 : -1); if (k < 0) k = au.findIndex(x => /suhr$/.test(nk(x))); return au.map((x, i) => i === k ? `<b>${esc(x)}</b>` : esc(x)).join(", "); };
      $("#pubs").innerHTML = list.length ? years.map(y => `<h3 class="yr-h">${y}</h3><ol class="pubs">${list.filter(p => p.year === y).map(p => `
        <li>${p.doi ? `<a class="ttl" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${esc(p.title)}</a>` : `<span class="ttl">${esc(p.title)}</span>`}
        ${p.authors ? `<div class="au">${hl(p.authors)}</div>` : ""}
        <div><span class="ven">${esc(p.venue)}</span>${p.vol ? ", " + esc(p.vol) : ""}${p.year ? " (" + p.year + ")" : ""}
        ${p.doi ? ` · <a class="doi" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">DOI ↗</a>` : ""}</div></li>`).join("")}</ol>`).join("")
        : `<p style="color:var(--muted)">No entries yet.</p>`;
    };
    document.querySelectorAll("[data-type]").forEach(b => b.onclick = () => {
      document.querySelectorAll("[data-type]").forEach(x => x.classList.remove("on")); b.classList.add("on"); type = b.dataset.type; draw();
    });
    $("#q").oninput = e => { q = e.target.value.toLowerCase(); draw(); };
    draw();
  }

  /* ---------- NEWS ---------- */
  /* ---------- GLOBAL NETWORK: collaborator cards ---------- */
  if (page === "network" && window.COLLABORATORS && $("#collab-people")) {
    $("#collab-people").innerHTML = window.COLLABORATORS.map(c => `
      <div class="gc card">
        <div class="gc-logo"><img src="assets/img/logos/${c.logo}.png" alt="${esc(c.inst)}"></div>
        <h3><a href="${c.link}" target="_blank" rel="noopener">${esc(c.name)}&nbsp;<span aria-hidden="true">↗</span></a></h3>
        <p class="gc-t">${esc(c.title)}</p><p class="gc-i">${esc(c.inst)}</p></div>`).join("");
  }

  if (page === "news") {
    let cat = "All";
    const draw = () => {
      $("#news").innerHTML = window.NEWS.filter(n => cat === "All" || n.cat === cat).map(n => `
        <div class="news-item"><div class="d">${esc(n.date)}<br><span class="tag ${n.cat === "Event" ? "t-am" : n.cat === "Award" ? "t-green" : "t-bsr"}" style="margin-top:6px">${n.cat}</span></div>
        <div><h3>${n.link ? `<a href="${n.link}" target="_blank" rel="noopener">${esc(n.title)}</a>` : esc(n.title)}</h3><p>${esc(n.body)}</p>
          ${n.img ? (n.link ? `<a href="${n.link}" target="_blank" rel="noopener">` : "") + `<img src="${n.img}" alt="${esc(n.title)}" loading="lazy" style="margin-top:12px;border-radius:10px;border:1px solid var(--line);max-width:560px">` + (n.link ? "</a>" : "") : ""}
          ${n.link ? `<p class="src"><a href="${n.link}" target="_blank" rel="noopener">Read more${n.source ? " — " + esc(n.source) : ""} ↗</a></p>` : ""}</div></div>`).join("");
    };
    document.querySelectorAll("[data-cat]").forEach(b => b.onclick = () => {
      document.querySelectorAll("[data-cat]").forEach(x => x.classList.remove("on")); b.classList.add("on"); cat = b.dataset.cat; draw();
    });
    draw();
  }
})();

/* world maps: on narrow screens start the scrollable map centred on Korea */
document.querySelectorAll(".map-scroll").forEach(el => {
  const c = () => { if (el.scrollWidth > el.clientWidth) el.scrollLeft = el.scrollWidth * 0.55 - el.clientWidth / 2; };
  c(); window.addEventListener("load", c);
});
