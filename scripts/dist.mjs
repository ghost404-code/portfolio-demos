// Copies the static site into dist/ (the folder Vercel publishes).
import { cpSync, rmSync, mkdirSync } from "node:fs";

const items = ["index.html", "assets", "dentiste", "avocat", "orthophoniste", "fiduciaire"];
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist");
for (const item of items) cpSync(item, `dist/${item}`, { recursive: true });
console.log("dist/ ready:", items.join(", "));
