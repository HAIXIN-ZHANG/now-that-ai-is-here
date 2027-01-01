import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

// Runs the commands that readers copy, as they stand in the texts, with stand-ins for the programs
// that could delete something or cost money.

const topics = (locale: string) => `book/practice/${locale}/topics`;

function published(file: string, needle: string): string {
  const blocks = [...readFileSync(file, "utf8").matchAll(/^( *)```bash\n([\s\S]*?)^\1```/gm)];
  const found = blocks.filter((block) => block[2].includes(needle));
  assert.equal(found.length, 1, `${file}: one bash block with ${needle}`);
  return found[0][2];
}

function inEmptyFolder(run: (folder: string, bin: string) => void): void {
  const folder = mkdtempSync(path.join(tmpdir(), "practice-"));
  try {
    mkdirSync(path.join(folder, "bin"));
    run(folder, path.join(folder, "bin"));
  } finally {
    rmSync(folder, { recursive: true });
  }
}

function program(bin: string, name: string, script: string): void {
  writeFileSync(path.join(bin, name), `#!/bin/sh\n${script}\n`);
  chmodSync(path.join(bin, name), 0o755);
}

const bash = (script: string, cwd: string, bin: string) =>
  execFileSync("bash", ["-c", script], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });

test("a cluster is deleted only if its certificate is the one in the reader’s folder", () => {
  for (const locale of ["zh", "en"]) {
    const files = readdirSync(topics(locale)).map((name) => path.join(topics(locale), name));
    const deleting = files.filter((file) => readFileSync(file, "utf8").includes("kind delete cluster"));
    assert.equal(deleting.length, 5, locale);
    for (const file of deleting) {
      assert.equal(readFileSync(file, "utf8").match(/kind delete cluster/g)?.length, 2, `${file}: only in the two blocks that compare`);
      const script = published(file, "kind delete cluster");
      inEmptyFolder((folder, bin) => {
        const config = (authority: string) => `clusters:\n- cluster:\n    certificate-authority-data: ${authority}\n`;
        program(bin, "kind", `if [ "$1" = get ]; then cat "${folder}/now"; else touch "${folder}/deleted"; fi`);
        const deletes = (mine: string | null, now: string | null) => {
          for (const [name, text] of [["kubeconfig", mine], ["now", now]] as const) {
            rmSync(path.join(folder, name), { force: true });
            if (text !== null) writeFileSync(path.join(folder, name), text);
          }
          rmSync(path.join(folder, "deleted"), { force: true });
          bash(script, folder, bin);
          return existsSync(path.join(folder, "deleted"));
        };
        assert.equal(deletes(config("AAA="), config("AAA=")), true, file);
        assert.equal(deletes(config("AAA="), config("BBB=")), false, `${file}: another cluster`);
        assert.equal(deletes(config("AAA="), null), false, `${file}: no connection`);
        assert.equal(deletes(null, config("AAA=")), false, `${file}: no kubeconfig`);
        assert.equal(deletes(null, null), false, `${file}: neither`);
      });
    }
  }
});

test("the stand-in for Codex never lets the real one answer", () => {
  const script = published(`${topics("zh")}/codex-call-it-from-a-script.md`, "mktemp");
  inEmptyFolder((folder, bin) => {
    program(bin, "codex", `touch "${folder}/real"`);
    writeFileSync(path.join(folder, "explain.sh"), `codex exec || { touch "${folder}/failed"; exit 1; }\n`);
    assert.match(bash(script, folder, bin), /1\n$/);
    assert.ok(existsSync(path.join(folder, "failed")), "the stand-in was called");
    rmSync(path.join(folder, "failed"));
    for (const broken of ["mktemp", "chmod"]) {
      program(bin, broken, "exit 1");
      bash(script, folder, bin);
      assert.ok(!existsSync(path.join(folder, "failed")), `${broken} fails, so nothing runs`);
      rmSync(path.join(bin, broken));
    }
    assert.ok(!existsSync(path.join(folder, "real")), "the real one was never called");
  });
});

test("nothing that Terraform built is destroyed without its label or its id", () => {
  for (const locale of ["zh", "en"]) {
    const files = readdirSync(topics(locale)).filter((name) => name.startsWith("terraform-"));
    assert.equal(files.length, 5);
    for (const name of files) {
      const text = readFileSync(path.join(topics(locale), name), "utf8");
      const first = text.indexOf("terraform destroy`");
      assert.ok(first > text.indexOf("docker inspect"), `${name}: how to know an old set comes first`);
      assert.ok(text.slice(0, first).includes("docker volume ls --filter label=practice="), `${name}: the label comes first`);
    }
  }
});
