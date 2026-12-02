(() => {
  const categories = [
    ["projects", "Projects"],
    ["experience", "Experience"],
    ["education", "Education"],
    ["awards", "Awards"],
    ["updates", "LinkedIn updates"]
  ];
  const root = document.querySelector("#manage-records");
  const formUrl = "https://github.com/iluvtaho/iluvtaho.github.io/issues/new?template=portfolio-manage.yml";

  const node = (tag, className, text) => {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = String(text);
    return el;
  };

  function titleFor(category, item) {
    if (category === "experience") return [item.role, item.organization].filter(Boolean).join(" — ") || "Untitled experience";
    if (category === "education") return item.qualification || "Untitled qualification";
    if (category === "awards") return item.title || "Untitled award";
    if (category === "updates") return item.title || "Untitled update";
    return item.title || "Untitled project";
  }

  async function copy(text, button, doneLabel) {
    try {
      await navigator.clipboard.writeText(text);
      const old = button.textContent;
      button.textContent = doneLabel;
      window.setTimeout(() => { button.textContent = old; }, 1600);
    } catch (error) {
      window.prompt("Copy this text:", text);
    }
  }

  function recordCard(category, label, item) {
    const card = node("article", "card admin-record");
    const detail = node("div", "");
    detail.append(node("h3", "", titleFor(category, item)));
    detail.append(node("span", "muted-line", label + (item.status ? " · " + item.status : "")));
    detail.append(node("p", "record-id", "ID: " + (item.id || "Missing ID")));
    const summary = item.summary || item.description || item.context || item.details || item.excerpt || "";
    if (summary) detail.append(node("p", "", summary.length > 180 ? summary.slice(0, 177) + "..." : summary));
    if (Array.isArray(item.images) && item.images.length) detail.append(node("small", "muted-line", item.images.length + " attached image(s)"));

    const actions = node("div", "admin-record-actions");
    const copyId = node("button", "admin-action", "Copy ID");
    copyId.type = "button";
    copyId.addEventListener("click", () => copy(item.id || "", copyId, "Copied ID"));
    actions.append(copyId);

    const copyJson = node("button", "admin-action", "Copy JSON");
    copyJson.type = "button";
    copyJson.addEventListener("click", () => copy(JSON.stringify(item, null, 2), copyJson, "Copied JSON"));
    actions.append(copyJson);

    const manage = node("a", "admin-action", "Edit / delete");
    manage.href = formUrl;
    manage.target = "_blank";
    manage.rel = "noopener noreferrer";
    actions.append(manage);

    card.append(detail, actions);
    return card;
  }

  async function main() {
    if (!root) return;
    let count = 0;
    for (const [key, label] of categories) {
      const section = node("section", "manage-category");
      section.append(node("h3", "", label));
      const list = node("div", "admin-records");
      try {
        const response = await fetch("/data/" + key + ".json", { cache: "no-store" });
        if (!response.ok) throw new Error("Could not load " + label);
        const items = await response.json();
        if (Array.isArray(items) && items.length) {
          items.forEach(item => {
            list.append(recordCard(key, label, item));
            count++;
          });
        } else {
          list.append(node("p", "admin-empty", "No dashboard-managed entries yet."));
        }
      } catch (error) {
        list.append(node("p", "admin-empty", "Unable to load " + label + "."));
        console.warn(error);
      }
      section.append(list);
      root.append(section);
    }
    const countEl = document.querySelector("#manage-count");
    if (countEl) countEl.textContent = count + " dashboard-managed entr" + (count === 1 ? "y" : "ies");
  }

  main();
})();
