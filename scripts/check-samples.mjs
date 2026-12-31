// Compiles every `sc`/`scs` block of the book and lists the ones that fail.
//
//   node scripts/check-samples.mjs <SocordiaC.dll> <Socordia.Base.dll> [report.json]
import { execFile } from "node:child_process";
import { mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { availableParallelism, tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const [compiler, baseLibrary, report] = process.argv.slice(2);
if (!compiler || !baseLibrary) {
    console.error("usage: node scripts/check-samples.mjs <SocordiaC.dll> <Socordia.Base.dll> [report.json]");
    process.exit(2);
}

const root = fileURLToPath(new URL("../src/", import.meta.url));

async function blocksOf(file) {
    const blocks = [];
    let block = null;
    const lines = (await readFile(file, "utf8")).split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
        if (block) {
            if (line.trim() === block.fence) {
                blocks.push(block);
                block = null;
            } else {
                block.code.push(line.startsWith(block.indent) ? line.slice(block.indent.length) : line);
            }
            continue;
        }
        const open = /^(\s*)(```+)(sc|scs)\b/.exec(line);
        if (open) {
            block = { file: relative(root, file).replaceAll("\\", "/"), line: index + 1, indent: open[1], fence: open[2], code: [] };
        }
    }
    return blocks;
}

function compile(block, folder, number) {
    const source = join(folder, `block${number}.scs`);
    const code = block.code.join("\n");
    const args = [resolve(compiler), source, "--reference", resolve(baseLibrary),
        "--root-namespace", `Block${number}`, "--output-path", join(folder, `block${number}.dll`)];
    if (!/\bfunc\s+main\b/.test(code)) {
        args.push("--output-type", "Library");
    }
    return writeFile(source, code).then(() => new Promise(done => {
        execFile("dotnet", args, { cwd: folder, timeout: 60_000 }, (error, stdout, stderr) => {
            const errors = `${stderr}\n${stdout}`.split(/\r?\n/).filter(line => line.startsWith("Error:"))
                .map(line => line.replace(/^Error: (.*?\.scs:\d+:\d+ )?/, ""));
            done(error ? (errors.length ? errors : [error.message.split("\n")[0]]) : null);
        });
    }));
}

const files = (await readdir(root, { recursive: true })).filter(name => name.endsWith(".md")).sort();
const blocks = (await Promise.all(files.map(name => blocksOf(join(root, name))))).flat();
const folder = await mkdtemp(join(tmpdir(), "samples-"));
const failures = [];
let next = 0;

await Promise.all(Array.from({ length: availableParallelism() }, async () => {
    while (next < blocks.length) {
        const number = next++;
        const errors = await compile(blocks[number], folder, number);
        if (errors) {
            const { file, line } = blocks[number];
            failures.push({ file, line, errors });
        }
    }
}));

await rm(folder, { recursive: true, force: true });
failures.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
for (const failure of failures) {
    console.log(`${failure.file}:${failure.line}: ${failure.errors[0]}`);
}
console.log(`${blocks.length - failures.length} of ${blocks.length} blocks compile, ${failures.length} fail.`);
if (report) {
    await writeFile(report, JSON.stringify(failures, null, 1));
}
process.exit(failures.length ? 1 : 0);
