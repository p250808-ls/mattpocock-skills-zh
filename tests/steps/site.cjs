// 把網站的資料和規則（rules.js）載進來，給步驟使用。網站本身是給瀏覽器的，所以先放一個 window。
const path = require("path");
const root = path.join(__dirname, "..", "..");
global.window = global.window || {};
for (const f of ["content.js", "data/skills-a.js", "data/skills-b.js", "data/skills-c.js", "data/reference.js", "rules.js"]) {
  require(path.join(root, f));
}
module.exports = { Rules: window.Rules, SKILLS: window.SKILLS, CHAPTERS: window.CHAPTERS };
