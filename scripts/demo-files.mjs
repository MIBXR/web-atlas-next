import fs from 'node:fs';

export function demoFiles(root, relative, resolveFile) {
  const result = [];
  for (const name of fs.readdirSync(resolveFile(root, relative)).sort()) {
    if (name === 'node_modules') continue;
    const child = relative + '/' + name;
    const stat = fs.lstatSync(resolveFile(root, child));
    if (stat.isDirectory()) result.push(...demoFiles(root, child, resolveFile));
    else if (stat.isFile()) result.push(child);
    else throw new Error(`Unsupported filesystem object: ${child}`);
  }
  return result;
}
