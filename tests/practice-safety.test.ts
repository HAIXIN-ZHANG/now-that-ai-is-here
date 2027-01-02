import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";

// Runs the commands that readers copy, as they stand in the texts, with stand-ins for the programs
// that could delete something or cost money.

const topics = (locale: string) => `book/practice/${locale}/topics`;

function published(file: string, needle: string, language = "bash"): string {
  const blocks = [...readFileSync(file, "utf8").matchAll(new RegExp(`^( *)\`\`\`${language}\\n([\\s\\S]*?)^\\1\`\`\``, "gm"))];
  const found = blocks.filter((block) => block[2].includes(needle));
  assert.equal(found.length, 1, `${file}: one ${language} block with ${needle}`);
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

const installed = (shell: string) => process.env.PATH!.split(":").some((folder) => existsSync(path.join(folder, shell)));
const run = (script: string, cwd: string, bin: string, shell = "bash") =>
  execFileSync(shell, ["-c", script], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], env: { ...process.env, PATH: `${bin}:${process.env.PATH}` } });

test("a cluster is deleted only if its certificate is the one in the reader’s folder", () => {
  for (const locale of ["zh", "en"]) {
    const files = readdirSync(topics(locale)).map((name) => path.join(topics(locale), name));
    const deleting = files.filter((file) => readFileSync(file, "utf8").includes("kind delete cluster"));
    assert.equal(deleting.length, 5, locale);
    const deletions = new Map<string, [string, string]>();
    for (const file of deleting) {
      assert.equal(readFileSync(file, "utf8").match(/kind delete cluster/g)?.length, 2, `${file}: only in the two blocks that compare`);
      for (const [shell, language] of [["bash", "bash"], ["pwsh", "powershell"]] as const) {
        const script = published(file, "kind delete cluster", language);
        if (installed(shell)) deletions.set(script, [shell, file]);
      }
    }
    for (const [script, [shell, file]] of deletions) {
      inEmptyFolder((folder, bin) => {
        const config = (authority: string) => `clusters:\n- cluster:\n    certificate-authority-data: ${authority}\n`;
        program(bin, "kind", `if [ "$1" = get ]; then cat "${folder}/now"; else touch "${folder}/deleted"; fi`);
        const deletes = (mine: string | null, now: string | null) => {
          for (const [name, text] of [["kubeconfig", mine], ["now", now]] as const) {
            rmSync(path.join(folder, name), { force: true });
            if (text !== null) writeFileSync(path.join(folder, name), text);
          }
          rmSync(path.join(folder, "deleted"), { force: true });
          run(script, folder, bin, shell);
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
    assert.match(run(script, folder, bin), /1\n$/);
    assert.ok(existsSync(path.join(folder, "failed")), "the stand-in was called");
    rmSync(path.join(folder, "failed"));
    for (const broken of ["mktemp", "chmod"]) {
      program(bin, broken, "exit 1");
      run(script, folder, bin);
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
  for (const locale of ["zh", "en"] as const) {
    const files = readdirSync(topics(locale)).filter((name) => name.startsWith("kubernetes-"));
    assert.equal(files.length, 8);
    const scripts = { bash: new Set<string>(), powershell: new Set<string>() };
    for (const name of files) {
      const file = path.join(topics(locale), name), text = readFileSync(file, "utf8");
      for (const language of ["bash", "powershell"] as const) scripts[language].add(published(file, "NOTHING", language).replace(/^ +(?=\S)/gm, ""));
      // The commands that change the cluster come after it, and so does each clean-up of a topic.
      for (const change of ["kubectl apply", "kubectl delete", "kind load docker-image", "kind create cluster"]) {
        const first = text.search(new RegExp("^ *(?:- .*)?`?" + change, "m"));
        assert.ok(first < 0 || first > text.indexOf("NOTHING"), `${name}: ${change}`);
      }
      assert.ok(!/`kubectl config current-context`/.test(text), `${name}: the name of a context proves nothing`);
      if (!name.includes("takes-over")) {
        const cleanUp = text.slice(text.search(/^### (?:清理|Clean-up)/m)), look = cleanUp.indexOf(said[locale].same);
        assert.ok(look > 0 && look < cleanUp.search(/`?kubectl delete|helm uninstall/), `${name}: the clean-up looks first`);
      }
    }
    for (const each of Object.values(scripts)) assert.equal(each.size, 1, `${locale}: the same block everywhere`);
    const [[bashBlock], [powershellBlock]] = [[...scripts.bash], [...scripts.powershell]];
    // After the block, a hand that goes on typing.
    const typed = "\nkubectl apply -f web.yaml\nhelm uninstall east\nkind load docker-image web:1 --name courts\n";
    const shells = [
      ["bash", bashBlock + typed + 'echo "$KUBECONFIG"'],
      ["zsh", bashBlock + typed + 'echo "$KUBECONFIG"'],
      ["pwsh", powershellBlock + typed + "$env:KUBECONFIG"],
    ].filter(([shell]) => installed(shell));
    for (const [shell, script] of shells) inEmptyFolder((folder, bin) => {
      const change = `echo "$0" >> "${folder}/changed"`;
      program(bin, "kind", `
        [ "$1" = get ] || { ${change}; exit; }
        [ -e "${folder}/away" ] && { echo "cannot connect" >&2; exit 1; }
        if [ "$2" = clusters ]; then cat "${folder}/clusters"; exit 0; fi
        [ -e "${folder}/now" ] && cat "${folder}/now" || exit 1`);
      // What the real one answers about the file, by hand: \`authority\` is the one of the cluster in use.
      program(bin, "kubectl", `
        case "$1 $2" in
          "config current-context") [ -e "${folder}/context" ] && cat "${folder}/context" || exit 1;;
          "config view") [ -e "${folder}/authority" ] && cat "${folder}/authority" || exit 1;;
          *) ${change};;
        esac`);
      program(bin, "helm", change);
      const answer = (state: Record<string, string>) => {
        for (const name of ["kubeconfig", "context", "authority", "clusters", "now", "away", "no-cluster", "changed"]) {
          rmSync(path.join(folder, name), { force: true });
          if (name in state || name === "clusters") writeFileSync(path.join(folder, name), state[name] ?? "");
        }
        const printed = run(script, folder, bin, shell).trim().split("\n");
        const word = Object.entries(said[locale]).find(([, text]) => printed[0].startsWith(text))?.[0];
        const stopped = word === "stop";
        assert.equal(existsSync(path.join(folder, "changed")), !stopped, `${shell}: ${printed}`);
        const config = printed.at(-1)!;
        assert.ok(stopped ? config === "/dev/null" || /no-cluster-[0-9a-f-]{36}$/.test(config) : /kubeconfig$/.test(config), config);
        if (state.kubeconfig !== undefined) assert.equal(readFileSync(path.join(folder, "kubeconfig"), "utf8"), state.kubeconfig);
        return word;
      };
      const file = "clusters:\n- name: kind-courts\n", now = (authority: string, port = 1) => `    certificate-authority-data: ${authority}\n    server: https://127.0.0.1:${port}\n`;
      const mine = { kubeconfig: file, context: "kind-courts\n", authority: "AAA= https://127.0.0.1:1", clusters: "courts\nother\n", now: now("AAA=") };
      assert.equal(answer(mine), "same", shell);
      assert.equal(answer({}), "none", shell);
      assert.equal(answer({ clusters: "courts-of-another\n" }), "none", shell);
      // Deleting a cluster leaves a file that says nothing.
      assert.equal(answer({ kubeconfig: "apiVersion: v1\nkind: Config\n" }), "none", shell);
      assert.equal(answer({ kubeconfig: 'apiVersion: v1\nclusters: null\ncontexts: []\ncurrent-context: ""\nkind: Config\npreferences: {}\nusers: null\n' }), "none", shell);
      for (const [why, state] of Object.entries<Record<string, string>>({
        "another cluster with both names": { ...mine, now: now("BBB=") },
        "the same certificate at another address": { ...mine, now: now("AAA=", 2) },
        "a cluster that gives no address": { ...mine, authority: "AAA= ", now: "    certificate-authority-data: AAA=\n" },
        "the context is another one": { ...mine, context: "work\n" },
        "not made from this folder": { clusters: "courts\n", now: now("AAA=") },
        "there, but not running": { clusters: "courts\n" },
        "written here, but not in this Docker": { ...mine, clusters: "", now: "" },
        "a file with a cluster, its certificate elsewhere and no context": { kubeconfig: "clusters:\n- name: work\n  cluster:\n    certificate-authority: /work/ca.crt\n" },
        "a file with only a user": { kubeconfig: "apiVersion: v1\nusers:\n- name: work\n" },
        "no connection": { away: "" },
        "no connection, and one written here": { ...mine, away: "" },
        "a file with the name we once used for nothing": { ...mine, now: now("BBB="), "no-cluster": file },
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
