const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");

const rootDir = path.resolve(__dirname, "..");
let registered = false;

function registerTsLoader() {
  if (registered) return;
  registered = true;
  const originalResolve = Module._resolveFilename;
  Module._resolveFilename = function (request, parent, isMain, options) {
    if (typeof request === "string" && request.startsWith("@/")) {
      return originalResolve.call(this, path.join(rootDir, request.slice(2)), parent, isMain, options);
    }
    return originalResolve.call(this, request, parent, isMain, options);
  };
  require.extensions[".ts"] = (module, filename) => {
    const source = fs.readFileSync(filename, "utf8");
    const { outputText } = ts.transpileModule(source, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
    });
    module._compile(outputText, filename);
  };
}

function loadFromRoot(relativePath) {
  registerTsLoader();
  return require(path.resolve(rootDir, relativePath));
}

module.exports = { loadFromRoot };
