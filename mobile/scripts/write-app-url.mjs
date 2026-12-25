// Ghi địa chỉ web ra tệp để trang offline.html biết phải mở lại trang nào.
import { writeFileSync } from "node:fs";
import { appUrl } from "../app-url.mjs";

const target = new URL("../www/app-url.js", import.meta.url);
writeFileSync(target, `window.APP_URL = ${JSON.stringify(appUrl)};\n`);
console.log("Ứng dụng sẽ mở:", appUrl);
