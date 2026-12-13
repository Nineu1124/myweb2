// Next's client requests __next.<segment>.__PAGE__.txt. In some Windows
// exports, the separators inside that filename become nested directories.
// Supply the flat URL on any static host, keeping the original export intact.
import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../out/", import.meta.url));
for (const file of readdirSync(root, { recursive: true })) {
  if (!file.endsWith(".txt")) continue;
  const parts = file.split(sep);
  const start = parts.findIndex((part) => part.startsWith("__next."));
  if (start < 0 || start === parts.length - 1) continue;
  const flat = join(root, ...parts.slice(0, start), parts.slice(start).join("."));
  if (!existsSync(flat)) copyFileSync(join(root, file), flat);
}
