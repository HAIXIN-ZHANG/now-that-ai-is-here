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

test("before anything is changed, the cluster has to be the one made from this folder", () => {
  const said = {
    zh: { same: "是同一个", none: "还没有集群", stop: "停" },
    en: { same: "It's the same one", none: "No cluster yet", stop: "Stop" },
  };
  const config = (...authorities: string[]) => authorities.map((each) => `- cluster:\n    certificate-authority-data: ${each}\n`).join("");
  for (const locale of ["zh", "en"] as const) {
    const files = readdirSync(topics(locale)).filter((name) => name.startsWith("kubernetes-"));
    assert.equal(files.length, 8);
    const scripts = new Set<string>();
    for (const name of files) {
      const file = path.join(topics(locale), name), text = readFileSync(file, "utf8");
      const script = published(file, "no-cluster");
      scripts.add(script.replace(/^ +(?=\S)/gm, ""));
      // The commands that change the cluster come after it, and so does each clean-up of a topic.
      for (const change of ["kubectl apply", "kubectl delete", "kind load docker-image", "kind create cluster"]) {
        const first = text.search(new RegExp("^ *(?:- .*)?`?" + change, "m"));
        assert.ok(first < 0 || first > text.indexOf("no-cluster"), `${name}: ${change}`);
      }
      assert.ok(!/`kubectl config current-context`/.test(text), `${name}: the name of a context proves nothing`);
      if (!name.includes("takes-over")) {
        const cleanUp = text.slice(text.search(/^### (?:清理|Clean-up)/m)), look = cleanUp.indexOf(said[locale].same);
        assert.ok(look > 0 && look < cleanUp.search(/`?kubectl delete|helm uninstall/), `${name}: the clean-up looks first`);
      }
    }
    assert.equal(scripts.size, 1, `${locale}: the same block everywhere`);
    const [script] = scripts;
    for (const shell of ["bash", ...existsSync("/bin/zsh") ? ["/bin/zsh"] : []]) inEmptyFolder((folder, bin) => {
      program(bin, "kind", `
        [ -e "${folder}/away" ] && { echo "cannot connect" >&2; exit 1; }
        if [ "$2" = clusters ]; then cat "${folder}/clusters"; exit 0; fi
        [ -e "${folder}/now" ] && cat "${folder}/now" || exit 1`);
      program(bin, "kubectl", `grep -q "" "$KUBECONFIG" && [ -s "${folder}/context" ] && cat "${folder}/context" || exit 1`);
      const answer = (state: Record<string, string>) => {
        for (const name of ["kubeconfig", "context", "clusters", "now", "away"]) {
          rmSync(path.join(folder, name), { force: true });
          if (name in state || name === "clusters") writeFileSync(path.join(folder, name), state[name] ?? "");
        }
        const [says, config] = execFileSync(shell, ["-c", script + '\necho "$KUBECONFIG"'], {
          cwd: folder, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, PATH: `${bin}:${process.env.PATH}` },
        }).trim().split("\n");
        const [word] = Object.entries(said[locale]).find(([, text]) => says.startsWith(text)) ?? [];
        // After a stop, kubectl has nothing to talk to.
        assert.equal(path.basename(config), word === "stop" ? "no-cluster" : "kubeconfig");
        return word;
      };
      const mine = { kubeconfig: config("AAA="), context: "kind-courts\n", clusters: "courts\nother\n", now: config("AAA=") };
      assert.equal(answer(mine), "same");
      assert.equal(answer({}), "none");
      assert.equal(answer({ clusters: "courts-of-another\n" }), "none");
      // Deleting a cluster leaves an empty file behind.
      assert.equal(answer({ kubeconfig: "apiVersion: v1\nclusters: null\n" }), "none");
      for (const [why, state] of Object.entries<Record<string, string>>({
        "another cluster with both names": { ...mine, now: config("BBB=") },
        "the context is another one": { ...mine, context: "work\n" },
        "a file with two clusters": { ...mine, kubeconfig: config("AAA=", "BBB=") },
        "not made from this folder": { clusters: "courts\n", now: config("AAA=") },
        "there, but not running": { clusters: "courts\n" },
        "written here, but not in this Docker": { kubeconfig: config("AAA="), context: "kind-courts\n" },
        "no connection": { away: "" },
        "no connection, and one written here": { ...mine, away: "" },
      })) assert.equal(answer(state), "stop", `${shell}: ${why}`);
    });
  }
});

test("Terraform destroys only what has a label, and an older set loses only its containers, by id", () => {
  for (const locale of ["zh", "en"]) {
    const files = readdirSync(topics(locale)).filter((name) => name.startsWith("terraform-"));
    assert.equal(files.length, 5);
    for (const name of files) {
      const text = readFileSync(path.join(topics(locale), name), "utf8");
      const cleanUp = text.slice(text.search(/^### (?:清理|Clean-up)/m), text.search(/^### (?:每步怎么带|Tutor notes)/m));
      const [, labelled, older, ...more] = cleanUp.split(/^\*\*(?:有|没有|If it has|If it has no) `labels`/m);
      assert.ok(labelled && older && !more.length, `${name}: two ways, and the reader chooses first`);
      assert.ok(labelled.indexOf("docker volume ls --filter label=practice=") < labelled.indexOf("terraform destroy`"), `${name}: the label comes first`);
      assert.match(older, /(?:别敲|don't run) `terraform destroy`/, name);
      assert.ok(!/docker volume rm/.test(older), `${name}: a volume without a label stays`);
      assert.ok(older.indexOf("docker inspect") < older.indexOf("docker rm -f"), `${name}: look before the container goes`);
      // Nobody is told any more to write the file by hand that says which Docker it was.
      assert.equal(text.match(/\$NOW"? > docker-here\.txt/g)?.length, 2, name);
    }
  }
});
