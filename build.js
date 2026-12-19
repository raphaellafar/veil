import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const out = process.env.PROBE ? "probe-dist" : "dist";
mkdirSync(out, { recursive: true });
for (const file of ["manifest.json", "open.js", "index.html", "style.css"])
  copyFileSync("src/" + file, out + "/" + file);
await build({
  entryPoints: [process.env.PROBE ? "tests/probe.js" : "src/app.js"],
  define: { ROUNDS: String(Number(process.env.PROBE)) },
  bundle: true,
  outfile: out + "/app.js",
  plugins: [
    {
      name: "local-worker",
      setup(b) {
        b.onLoad({ filter: /mix-tunnel\/dist\/esm\/index.js$/ }, ({ path }) => {
          const contents = readFileSync(path, "utf8").replace(
            /var WorkerFactory = .*?createBase64WorkerFactory\('([^']+)'.*/,
            (_, data) => {
              writeFileSync(
                out + "/worker.js",
                readFileSync("src/guard.js", "utf8") +
                  "\nstart().then(()=>{\n" +
                  Buffer.from(data, "base64").toString() +
                  '\n}).catch(()=>audit.postMessage("Topology failed"))',
              );
              return `function WorkerFactory(){
                const worker = new Worker("worker.js");
                worker.addEventListener("message", event => {
                  if(event.data?.kind !== "RouteLatchGatewayClosed") return;
                  event.stopImmediatePropagation();
                  window.dispatchEvent(new Event("routelatch-gateway-closed"));
                });
                return worker;
              }`;
            },
          );
          if (!contents.includes('new Worker("worker.js")'))
            throw Error("Unsupported SDK");
          return { contents };
        });
      },
    },
  ],
});
