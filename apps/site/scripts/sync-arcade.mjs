import { execFileSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const builder = resolve(here, "../../../scripts/build-arcade.cjs");
execFileSync(process.execPath, [builder], { stdio: "inherit" });
