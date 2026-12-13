// Serve the complete webfont, byte-for-byte. See THIRD_PARTY_NOTICES.md.
import { copyFileSync, mkdirSync } from "node:fs";
const dir = new URL("../public/fonts/", import.meta.url);
mkdirSync(dir, { recursive: true });
copyFileSync(new URL("../assets/zpix.woff2", import.meta.url), new URL("zpix.woff2", dir));
