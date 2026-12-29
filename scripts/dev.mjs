import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);

// Keep explicit CLI options and the PORT setting available to preview hosts.
const args = process.argv.slice(2).flatMap((arg) => {
  if (arg === "--host") return ["--hostname"];
  if (arg.startsWith("--host=")) return [arg.replace("--host=", "--hostname=")];
  return arg === "--strictPort" ? [] : [arg];
});
const hasPort = args.some(arg => /^--port(?:=|$)|^-p(?:[0-9]|$)/.test(arg));
if (!hasPort && !process.env.PORT) args.push("--port", "5505");

const child = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", ...args], {
  stdio: "inherit",
});
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => child.kill(signal));
}
child.on("exit", (code) => process.exit(code ?? 0));
