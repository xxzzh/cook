const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");

let registered = false;

function registerTsLoader() {
  if (registered) return;
  registered = true;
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
  return require(path.resolve(__dirname, "..", relativePath));
}

module.exports = { loadFromRoot };
