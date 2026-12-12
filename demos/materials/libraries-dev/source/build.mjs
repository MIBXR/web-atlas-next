import { build } from "esbuild";
import { copyFile, mkdir, readdir } from "node:fs/promises";
import { resolve } from "node:path";

const packages = await readdir("upstream");
const vendor = "../vendor/libraries-dev@9194b0e";

await build({
  entryPoints: ["preview/main.tsx"],
  alias: Object.fromEntries(packages.map(name => [name, resolve("upstream", name, "src/index.ts")])),
  outfile: `${vendor}/preview.js`,
  bundle: true,
  minify: true,
  format: "esm",
  jsx: "automatic",
  define: { "process.env.NODE_ENV": '"production"' },
});

for (const name of ["react", "react-dom", "scheduler", "three", "@paper-design/shaders"]) {
  const dir = `../licenses/${name.split("/").at(-1)}`;
  await mkdir(dir, { recursive: true });
  await copyFile(`node_modules/${name}/LICENSE`, `${dir}/LICENSE`);
}
await copyFile("node_modules/@paper-design/shaders/NOTICE", "../licenses/shaders/NOTICE");
