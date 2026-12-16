export const THEME_KEY = "santacircle-theme";

export type Theme = "light" | "dark";

/** Runs in <head> before the first paint, so the page never flashes the wrong theme. */
export const themeScript = `(function(){try{var t=localStorage.getItem("${THEME_KEY}")}catch(e){}
var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;
document.documentElement.classList.toggle("dark",d)})()`;
