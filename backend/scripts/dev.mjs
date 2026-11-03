import { spawn, spawnSync } from "node:child_process";

const shell = process.platform === "win32";
const build = spawnSync("npm", ["run", "build"], { stdio: "inherit", shell });
if (build.status !== 0) process.exit(build.status ?? 1);

const compiler = spawn("npm", ["exec", "--", "tsc", "-p", "tsconfig.build.json", "--watch", "--preserveWatchOutput"], { stdio: "inherit", shell });
const server = spawn(process.execPath, ["--watch", "dist/main.js"], { stdio: "inherit" });
let stopping = false;
function stop() {
  if (stopping) return;
  stopping = true;
  compiler.kill();
  server.kill();
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
compiler.on("exit", stop);
server.on("exit", stop);
