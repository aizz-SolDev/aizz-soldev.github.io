const grid = document.querySelector("#projectGrid");
const dialog = document.querySelector("#projectDialog");
const closeDialog = document.querySelector("#closeDialog");

document.querySelector(".github-link").href = CONFIG.githubProfile;
document.querySelector(".footer-brand").href = CONFIG.githubProfile;
document.querySelector("#year").textContent = new Date().getFullYear();
document.querySelector("#projectCount").textContent = CONFIG.projects.length;

CONFIG.projects.forEach((project, index) => {
  const card = document.createElement("button");
  card.className = "project-card";
  card.type = "button";
  card.style.setProperty("--glow", project.glow);
  card.innerHTML = `
    <div class="project-card-info">
      <span class="project-number">0${index + 1}</span>
      <h3>${project.name}</h3>
      <p>${project.description}</p>
      <div class="project-meta">
        <span class="project-language"><i></i>${project.language}</span>
        <span class="project-arrow">↗</span>
      </div>
    </div>
    <div class="project-art"><span class="project-glyph">${project.symbol}</span></div>
  `;
  card.addEventListener("click", () => openProject(project));
  grid.appendChild(card);
});

function openProject(project) {
  document.querySelector("#detailTitle").textContent = project.name;
  document.querySelector("#detailDescription").textContent = project.description;
  document.querySelector("#detailLanguage").textContent = project.language;
  document.querySelector("#detailSymbol").textContent = project.symbol;
  document.querySelector("#detailVisual").style.setProperty("--detail-glow", project.glow);
  document.querySelector("#detailGithub").href = project.github;

  const download = document.querySelector("#detailDownload");
  if (project.download) {
    download.hidden = false;
    download.href = project.download;
  } else {
    download.hidden = true;
  }

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
    history.replaceState(null, "", `#${slugify(project.name)}`);
  }
}

closeDialog.addEventListener("click", () => dialog.close());
dialog.addEventListener("click", (event) => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener("close", () => history.replaceState(null, "", location.pathname));

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

window.addEventListener("DOMContentLoaded", () => {
  const hash = location.hash.replace("#", "");
  if (!hash) return;
  const project = CONFIG.projects.find(item => slugify(item.name) === hash);
  if (project) openProject(project);
});
