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

  const addLink = (parent, value, label) => {
    const href = safeLink(value);
    if (!href) return;
    const link = el("a", "", label || "Open link ↗");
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
        media.append(el("p", "", item.title || "Featured project"));
      } else {
        media.append(el("div", "ph", "Featured project"));
      }

      const detail = el("div", "");
      detail.append(el("h3", "", item.title || "Featured project"));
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
      addLink(detail, item.pageUrl, "Explore the project ↗");
      if (!item.pageUrl) addLink(detail, item.link, "Project link ↗");
      container.append(media, detail);
    } catch (error) {
      console.warn(error);
    }
  }

  async function load(key) {
    const container = document.querySelector('[data-content-list="' + key + '"]');
    if (!container) return;
    try {
      const entries = await getData(key);
      if (entries.length === 0) return;
      const section = container.closest(".dynamic-section");
      if (section) section.hidden = false;

      entries.forEach((item) => {
        if (key === "projects") {
          const card = el("article", "card dynamic-card");
          addGallery(card, item.images, item.title);
          card.append(el("h3", "", item.title || "Untitled project"));
          if (item.status) card.append(el("span", "tag", item.status));
          if (item.summary) card.append(el("p", "", item.summary));
          const meta = [item.startDate, item.endDate].filter(Boolean).join(" – ");
          if (meta) card.append(el("small", "date", meta));
          if (Array.isArray(item.technologies) && item.technologies.length) {
            card.append(el("small", "muted-line", item.technologies.join(" · ")));
          }
          if (item.role) card.append(el("p", "muted-line", "Contribution: " + item.role));
          if (item.description) card.append(el("p", "dynamic-description", item.description));
          if (item.pageUrl) addLink(card, item.pageUrl, "Explore project ↗");
          if (item.link) addLink(card, item.link, "Project link ↗");
          container.append(card);
        } else if (key === "experience") {
          const entry = el("article", "timeline-entry");
          const date = [item.startDate, item.endDate].filter(Boolean).join(" – ");
          entry.append(el("span", "date", date));
          const detail = el("div", "");
          detail.append(el("h3", "", item.role || "Role"));
          detail.append(el("span", "muted-line", [item.organization, item.location].filter(Boolean).join(" · ")));
          if (item.description) detail.append(el("p", "", item.description));
          addLink(detail, item.link, "Organization / project ↗");
          entry.append(detail);
          container.append(entry);
        } else if (key === "education") {
          const row = el("article", "timeline-entry");
          row.append(el("span", "date", item.date || ""));
          const detail = el("div", "");
          detail.append(el("h3", "", item.qualification || "Qualification"));
          detail.append(el("span", "muted-line", item.institution || ""));
          if (item.details) detail.append(el("p", "", item.details));
          row.append(detail);
          container.append(row);
        } else if (key === "awards") {
          const row = el("article", "timeline-entry");
          row.append(el("span", "date", item.date || ""));
          const detail = el("div", "");
          detail.append(el("h3", "", item.title || "Award"));
          detail.append(el("span", "muted-line", item.issuer || ""));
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

  loadFeaturedProject();
  ["projects", "experience", "education", "awards", "updates"].forEach(load);
})();
