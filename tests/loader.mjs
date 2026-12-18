import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const STUBS = {
  'tesseract.js': 'tesseract.stub.mjs',
};

export async function resolve(specifier, context, nextResolve) {
  if (Object.prototype.hasOwnProperty.call(STUBS, specifier)) {
    return {
      url: new URL(`./stubs/${STUBS[specifier]}`, import.meta.url).href,
      shortCircuit: true,
    };
  }

  if ((specifier.startsWith('./') || specifier.startsWith('../')) && context.parentURL) {
    const parentPath = fileURLToPath(context.parentURL);
    const base = path.resolve(path.dirname(parentPath), specifier);
    if (specifier.endsWith('.js')) {
      if (existsSync(base)) return { url: pathToFileURL(base).href, shortCircuit: true };
    } else if (existsSync(`${base}.js`)) {
      return { url: pathToFileURL(`${base}.js`).href, shortCircuit: true };
    }
  }

  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.startsWith('file://') && url.endsWith('.js')) {
    const filePath = fileURLToPath(url);
    if (filePath.includes(`${path.sep}src${path.sep}`)) {
      const source = readFileSync(filePath, 'utf8');
      return { format: 'module', source, shortCircuit: true };
    }
  }
  return nextLoad(url, context);
}
