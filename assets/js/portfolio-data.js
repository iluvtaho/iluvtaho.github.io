(() => {
  const safeLink = (value) => {
    if (!value) return "";
    try {
      const url = new URL(value, window.location.origin);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  };
  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null && text !== "") node.textContent = String(text);
    return node;
  };
  const addLink = (parent, value, label, className = "") => {
    const href = safeLink(value);
    if (!href) return;
    const link = el("a", className, label || "Open link ↗");
    link.href = href;
    if (new URL(href).origin !== window.location.origin) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    parent.append(link);
  };
  function addGallery(parent, images, title) {
    if (!Array.isArray(images) || !images.length) return;
    const gallery = el("div", "project-gallery");
    images.forEach((src, index) => {
      const href = safeLink(src);
      if (!href) return;
      const image = el("img", "project-image");
      image.src = href;
      image.alt = (title || "Project") + " image " + (index + 1);
      image.loading = "lazy";
      gallery.append(image);
    });
    if (gallery.children.length) parent.append(gallery);
  }
  async function getData(key) {
    const response = await fetch("/data/" + key + ".json", { cache: "no-store" });
    if (!response.ok) throw new Error("Unable to load " + key);
    const entries = await response.json();
    if (!Array.isArray(entries)) throw new Error("Invalid data format for " + key);
    return entries;
  }
  function projectHref(item) {
    return safeLink(item.pageUrl) || (item.id ? "/portfolio/#" + encodeURIComponent(item.id) : "/portfolio/");
  }
  function renderRunnerPart(item, index) {
    const link = el("a", "part");
    link.href = projectHref(item);
    const code = el("b", "part-code", String.fromCharCode(65 + index));
    const title = el("span", "");
    title.append(el("strong", "", item.title || "Untitled project"));
    title.append(el("small", "", (item.technologies || []).slice(0, 2).join(" / ") || item.status || "Engineering build"));
    link.append(code, title, el("small", "", item.startDate || ""), el("i", "", "→"));
    return link;
  }
  async function loadHomeRunner() {
    const container = document.querySelector("[data-home-runner]");
    if (!container) return;
    try {
      (await getData("projects")).slice(0, 5).forEach((item, i) => container.append(renderRunnerPart(item, i)));
    } catch (error) {
      console.warn(error);
      container.append(el("p", "", "Project catalogue is temporarily unavailable."));
    }
  }
  async function loadFeaturedProject() {
    const container = document.querySelector("[data-featured-project]");
    if (!container) return;
    try {
      const entries = await getData("projects");
      const item = entries.find(project => project.featured);
      if (!item) {
        container.append(el("p", "muted-line", "No project is currently featured."));
        return;
      }
      const media = el("div", "panel");
      if (Array.isArray(item.images) && item.images.length) {
        const image = el("img", "featured-image");
        image.src = safeLink(item.images[0]);
        image.alt = (item.title || "Featured project") + " cover image";
        image.loading = "lazy";
        media.append(image);
      } else {
        media.append(el("div", "ph", "Featured project"));
      }
      const detail = el("div", "");
      detail.append(el("h3", "", item.title || "Featured project"));
      if (item.status) detail.append(el("span", "tag", item.status));
      if (item.summary) detail.append(el("p", "", item.summary));
      if (Array.isArray(item.metrics) && item.metrics.length) {
        const stats = el("div", "stats");
        item.metrics.slice(0, 3).forEach(metric => {
          const block = el("div", "");
          block.append(el("b", "", metric.value || ""));
          block.append(el("span", "", metric.label || ""));
          stats.append(block);
        });
        detail.append(stats);
      }
      addLink(detail, item.pageUrl, "Explore the project ↗", "arrow-link");
      if (!item.pageUrl) addLink(detail, item.link, "Project link ↗", "arrow-link");
      container.append(media, detail);
    } catch (error) {
      console.warn(error);
    }
  }
  function renderProject(item) {
    const article = el("article", "project-manual");
    if (item.id) article.id = item.id;
    const header = el("header", "");
    const index = el("b", "round-code", "•");
    const heading = el("div", "");
    const category = [item.technologies && item.technologies.slice(0, 2).join(" / "), item.startDate, item.endDate].filter(Boolean).join(" / ");
    heading.append(el("span", "micro-label", category || "Engineering project"), el("h2", "", item.title || "Untitled project"));
    header.append(index, heading, el("span", "project-status", item.status || "Project record"));
    article.append(header);
    const body = el("div", "project-body");
    const textCol = el("div", "");
    textCol.append(el("p", "project-lede", item.summary || item.description || "Project documentation."));
    if (item.description && item.summary) {
      const details = el("details", "");
      const summary = el("summary", "", "Read assembly notes");
      summary.append(el("span", "", "+"));
      details.append(summary, el("p", "", item.description));
      textCol.append(details);
    }
    if (item.pageUrl) addLink(textCol, item.pageUrl, "Open project page ↗", "arrow-link");
    else if (item.link) addLink(textCol, item.link, "External project link ↗", "arrow-link");
    const specs = el("dl", "mini-spec");
    const pairs = [["Role", item.role], ["Status", item.status], ["Period", [item.startDate, item.endDate].filter(Boolean).join(" – ")], ["Tools", Array.isArray(item.technologies) ? item.technologies.join(" · ") : ""]].filter(pair => pair[1]);
    pairs.forEach(([label, value]) => {
      const row = el("div", "");
      row.append(el("dt", "", label), el("dd", "", value));
      specs.append(row);
    });
    body.append(textCol, specs);
    if (Array.isArray(item.images) && item.images.length) addGallery(body, item.images, item.title);
    article.append(body);
    return article;
  }
  async function load(key) {
    const container = document.querySelector('[data-content-list="' + key + '"]');
    if (!container) return;
    try {
      const entries = await getData(key);
      if (!entries.length) return;
      const section = container.closest(".dynamic-section");
      if (section) section.hidden = false;
      entries.forEach(item => {
        if (key === "projects") {
          container.append(renderProject(item));
        } else if (key === "experience") {
          const entry = el("article", "timeline-entry");
          entry.append(el("span", "date", [item.startDate, item.endDate].filter(Boolean).join(" – ")));
          const detail = el("div", "");
          detail.append(el("h3", "", item.role || "Role"), el("span", "muted-line", [item.organization, item.location].filter(Boolean).join(" · ")));
          if (item.description) detail.append(el("p", "", item.description));
          addLink(detail, item.link, "Organization / project ↗");
          entry.append(detail);
          container.append(entry);
        } else if (key === "education") {
          const row = el("article", "timeline-entry");
          row.append(el("span", "date", item.date || ""));
          const detail = el("div", "");
          detail.append(el("h3", "", item.qualification || "Qualification"), el("span", "muted-line", item.institution || ""));
          if (item.details) detail.append(el("p", "", item.details));
          row.append(detail);
          container.append(row);
        } else if (key === "awards") {
          const row = el("article", "timeline-entry");
          row.append(el("span", "date", item.date || ""));
          const detail = el("div", "");
          detail.append(el("h3", "", item.title || "Award"), el("span", "muted-line", item.issuer || ""));
          if (item.context) detail.append(el("p", "", item.context));
          addLink(detail, item.link, "Certificate / announcement ↗");
          row.append(detail);
          container.append(row);
        } else if (key === "updates") {
          const row = el("article", "timeline-entry");
          row.append(el("span", "date", item.date || ""));
          const detail = el("div", "");
          detail.append(el("h3", "", item.title || "LinkedIn update"));
          if (item.excerpt) detail.append(el("p", "", item.excerpt));
          addLink(detail, item.url, "View LinkedIn post ↗");
          row.append(detail);
          container.append(row);
        }
      });
    } catch (error) {
      console.warn(error);
    }
  }
  loadHomeRunner();
  loadFeaturedProject();
  ["projects", "experience", "education", "awards", "updates"].forEach(load);
})();
