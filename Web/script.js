const ICONS = {
  phone: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="18" y="7" width="28" height="50" rx="5"/><path d="M26 14h12M29 50h6"/><circle cx="32" cy="44" r="1.5"/></svg>`,
  network: `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="46" r="3"/><path d="M20 38a17 17 0 0 1 24 0M13 31a27 27 0 0 1 38 0M6 24a37 37 0 0 1 52 0"/></svg>`,
  bolt: `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M36 5 14 35h16l-2 24 22-32H34z"/></svg>`,
  laptop: `<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="10" y="12" width="44" height="32" rx="3"/><path d="M6 51h52l-5-7H11z"/><path d="M28 48h8"/></svg>`
};

const grid = document.querySelector("#projectGrid");
const dialog = document.querySelector("#projectDialog");
const closeDialog = document.querySelector("#closeDialog");
document.querySelector(".github-link").href = CONFIG.githubProfile;
document.querySelector("#year").textContent = new Date().getFullYear();
document.querySelector("#projectCount").textContent = CONFIG.projects.length;

function renderProjects(language = document.documentElement.lang) {
  const locale = language === "en" ? "en" : "id";
  grid.replaceChildren();

  CONFIG.projects.forEach((project, index) => {
    const card = document.createElement("button");
    card.className = "project-card";
    card.type = "button";
    card.style.setProperty("--glow", project.glow);
    card.innerHTML = `
      <div class="project-card-info">
        <span class="project-number">0${index + 1}</span>
        <h3>${project.name}</h3>
        <p>${project.description[locale]}</p>
        <div class="project-meta">
          <span class="project-language"><i></i>${project.language}</span>
          <span class="project-status ${project.name === "LinkASD" ? "status-ready" : ""}">${project.status[locale]}</span>
          <span class="project-arrow" aria-hidden="true">↗</span>
        </div>
      </div>
      <div class="project-art" aria-hidden="true"><div class="project-icon">${ICONS[project.icon]}</div></div>
    `;
    card.addEventListener("click", () => {
      const projectPage = {
        LinkASD: "linkasd.html",
        PingASD: "pingasd.html",
        ASDboost: "asdboost.html",
        ASDmonitoring: "asdmonitoring.html"
      }[project.name];
      if (projectPage) window.location.href = projectPage;
    });
    grid.appendChild(card);
  });
}

renderProjects();
document.addEventListener("site-language-change", (event) => renderProjects(event.detail.language));

function openProject(project) {
  const locale = document.documentElement.lang === "en" ? "en" : "id";
  document.querySelector("#detailTitle").textContent = project.name;
  document.querySelector("#detailDescription").textContent = project.description[locale];
  document.querySelector("#detailLanguage").textContent = project.language;
  document.querySelector("#detailIcon").innerHTML = ICONS[project.icon];
  document.querySelector("#detailVisual").style.setProperty("--detail-glow", project.glow);
  document.querySelector("#detailGithub").href = project.github;
  const download = document.querySelector("#detailDownload");
  if (project.download) { download.hidden = false; download.href = project.download; }
  else { download.hidden = true; }
  if (typeof dialog.showModal === "function") { dialog.showModal(); history.replaceState(null, "", `#${slugify(project.name)}`); }
}
closeDialog.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
dialog.addEventListener("close", () => history.replaceState(null, "", location.pathname));
function slugify(value) { return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""); }
window.addEventListener("DOMContentLoaded", () => {
  const hash = location.hash.replace("#", "");
  if (!hash) return;
  const project = CONFIG.projects.find(item => slugify(item.name) === hash);
  if (project) openProject(project);
});
