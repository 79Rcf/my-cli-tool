#!/usr/bin/env node

"use strict";

const readline = require("readline");
const fs = require("fs");
const path = require("path");
const os = require("os"); // Added here
const { EventEmitter } = require("events");
const { execFile } = require("child_process");

const currentFolderName = path.basename(process.cwd());

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const emitter = new EventEmitter();

function question(prompt) {
  return new Promise(resolve => {
    rl.question(prompt, answer => resolve(answer));
  });
}

async function ask(questionText, defaultValue = "") {
  const prompt = defaultValue ? `${questionText} (${defaultValue}): ` : `${questionText}: `;
  const ans = (await question(prompt)).trim();
  return ans || defaultValue;
}

async function askVersion(questionText, defaultValue = "1.0.0") {
  while (true) {
    const v = await ask(questionText, defaultValue);
    if (/^\d+\.\d+\.\d+$/.test(v)) return v;
    console.log(" Invalid version format. Use x.y.z (example: 1.0.0).");
  }
}

async function confirm(promptText, defaultYes = true) {
  const def = defaultYes ? "Y/n" : "y/N";
  const ans = (await question(`${promptText} (${def}): `)).trim().toLowerCase();
  if (ans === "") return defaultYes;
  if (ans === "y" || ans === "yes") return true;
  if (ans === "n" || ans === "no") return false;
  return defaultYes;
}

function writePackageJson(pkg, filepath) {
  return new Promise((resolve, reject) => {
    const writable = fs.createWriteStream(filepath, { encoding: "utf8" });

    writable.on("error", err => {
      emitter.emit("error", `Write error: ${err.message}`);
      reject(err);
    });

    writable.on("finish", () => {
      emitter.emit("done", `File written to ${filepath}`);
      resolve();
    });

    emitter.emit("writingFile", `Writing package.json to ${filepath}`);

    writable.write(JSON.stringify(pkg, null, 2) + "\n");
    writable.end();
  });
}

function showFileContent(filepath) {
  return new Promise((resolve, reject) => {
    emitter.emit("execFile", `Showing contents of ${filepath}...`);
    const isWin = process.platform === "win32";

    if (isWin) {
      execFile("cmd.exe", ["/c", "type", filepath], (error, stdout, stderr) => {
        if (error) {
          emitter.emit("error", `execFile error: ${error.message}`);
          return reject(error);
        }
        if (stderr) emitter.emit("error", `execFile stderr: ${stderr}`);
        emitter.emit("fileContent", stdout);
        resolve(stdout);
      });
    } else {
      execFile("cat", [filepath], (error, stdout, stderr) => {
        if (error) {
          emitter.emit("error", `execFile error: ${error.message}`);
          return reject(error);
        }
        if (stderr) emitter.emit("error", `execFile stderr: ${stderr}`);
        emitter.emit("fileContent", stdout);
        resolve(stdout);
      });
    }
  });
}

async function main() {
  try {
    console.log("package.json generator\n");

    const name = await ask("name", currentFolderName);
    const version = await askVersion("version", "1.0.0");
    const description = await ask("description");
    const main = await ask("entry point", "index.js");
    const testCmd = await ask("test command", "echo \"Error: no test specified\" && exit 1");
    const gitRepo = await ask("git repository (URL)");
    const keywordsRaw = await ask("keywords (comma separated)");

    // Get OS username as default author
    const defaultAuthor = os.userInfo().username || "";
    const author = await ask("author", defaultAuthor);

    const license = await ask("license", "ISC");

    const pkg = {
      name,
      version,
      description,
      main,
      scripts: {
        test: testCmd
      }
    };

    if (gitRepo) {
      pkg.repository = { type: "git", url: gitRepo };
    }

    if (keywordsRaw) {
      pkg.keywords = keywordsRaw
        .split(",")
        .map(k => k.trim())
        .filter(k => k.length > 0);
    }

    if (author) pkg.author = author;
    if (license) pkg.license = license;

    console.log("\n Preview package.json:\n");
    console.log(JSON.stringify(pkg, null, 2));

    const ok = await confirm("Write package.json to current folder?");
    if (!ok) {
      console.log("Aborted. No file was written.");
      return;
    }

    const filepath = path.join(process.cwd(), "package.json");

    await writePackageJson(pkg, filepath);
    await showFileContent(filepath);

  } catch (err) {
    console.error("Error:", err.message || err);
    emitter.emit("error", err);
  } finally {
    rl.close();
  }
}

process.on("SIGINT", () => {
  console.log("\nInterrupted.");
  rl.close();
  process.exit(1);
});

emitter.on("writingFile", msg => console.log(` ${msg}`));
emitter.on("done", msg => console.log(`${msg}`));
emitter.on("error", err => console.error(` Error: ${err}`));
emitter.on("execFile", msg => console.log(` ${msg}`));
emitter.on("fileContent", content => {
  console.log(`\n📄 package.json content:\n${content}`);
});

main();
