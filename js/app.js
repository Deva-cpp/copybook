import { RECIPES } from "./recipes.js";

/** The recipe book: which recipe is open, and what the page and the assistant can read. */
export class Copybook {
  constructor(recipes) {
    this.recipes = recipes;
    this.openId = recipes[0].id;
    this.onOpen = () => {};
  }

  list() {
    return {
      recipes: this.recipes.map(({ id, title, language, written, install }) => ({ id, title, language, written, install })),
      open: this.openId,
      packageChecker: globalThis.document?.querySelector("#checker-link")?.href || "",
    };
  }

  read({ id }) {
    const recipe = this.recipes.find((entry) => entry.id === id);
    return recipe ? { ok: true, ...structuredClone(recipe) } : { ok: false, reason: "There is no such recipe.", field: "id" };
  }

  open({ id }) {
    const found = this.read({ id });
    if (!found.ok) return found;
    this.openId = id;
    this.onOpen();
    return { ok: true, open: id };
  }
}

export class App {
  static page = new Copybook(RECIPES);

  static start(document) {
    const find = (selector) => document.querySelector(selector);
    const checker = find("#checker-link").href;
    const show = () => {
      const recipe = App.page.read({ id: App.page.openId });
      for (const button of document.querySelectorAll("#recipes button")) button.setAttribute("aria-current", String(button.dataset.id === recipe.id));
      find("#recipe-title").textContent = recipe.title;
      find("#recipe-meta").textContent = `${recipe.language}, written in ${new Date(`${recipe.written}-15`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
      find("#recipe-install").textContent = recipe.install || "Nothing to install";
      find("#recipe-code").textContent = recipe.code;
      find("#recipe-note").textContent = recipe.note;
      find("#recipe-check").hidden = !recipe.install;
      find("#recipe-check").href = `${checker}#check=${encodeURIComponent(recipe.install)}`;
    };
    find("#recipes").replaceChildren(...App.page.recipes.map((recipe) => {
      const line = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.id = recipe.id;
      const language = document.createElement("span");
      language.textContent = recipe.language;
      button.append(recipe.title, language);
      button.addEventListener("click", () => App.page.open({ id: recipe.id }));
      line.append(button);
      return line;
    }));
    App.page.onOpen = show;
    show();
  }
}

if (typeof document !== "undefined") App.start(document);
