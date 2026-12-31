import { App } from "./js/app.js";

const RECIPE = { type: "string", enum: App.page.recipes.map((recipe) => recipe.id), description: "The recipe's id from website_get_recipes." };
const schema = (properties) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });

class SiteActions {
  static registerActions(actions) {
    actions.register({
      name: "get_recipes",
      description: "List every recipe with its id, language, date and install command, which one is open, and the package checker's link. Call it before you suggest a recipe.",
      effect: "read", inputSchema: schema({}), execute: () => App.page.list(),
    });
    actions.register({
      name: "read_recipe",
      description: "Read one recipe in full: its code, note and packages. Call it before you explain a recipe or say what it installs.",
      effect: "read", inputSchema: schema({ id: RECIPE }), execute: (args) => App.page.read(args),
    });
    actions.register({
      name: "open_recipe",
      description: "Open one recipe on the page. Call it only when the visitor asks to see or open a recipe.",
      effect: "write", inputSchema: schema({ id: RECIPE }), execute: (args) => App.page.open(args),
    });
  }
}

export const registerActions = SiteActions.registerActions;
