1.  Shebang line
#!/usr/bin/env node
This makes your script runnable directly in the terminal as a CLI command.

2.  core modules 
const readline = require("readline");  readline – handles interactive user prompts.
const fs = require("fs"); fs – writes the file using a writable stream.
const path = require("path"); path – ensures file paths work on Windows, macOS, Linux.
const os = require("os");  os – gets the system’s username to use as a default author.
const { EventEmitter } = require("events");  events – centralizes status/error messages.
const { execFile } = require("child_process");   
child_process.execFile – runs cat or type to show the file content after writing.

3.  EventEmitter for Centralized Logging

const emitter = new EventEmitter();

This decouples error handling and status messages from the main logic.

Emits events like "writingFile", "done", "error", "fileContent" so logging is consistent and easy to maintain

4. Writing the File with Streams
function writePackageJson(pkg, filepath) {
  const writable = fs.createWriteStream(filepath, { encoding: "utf8" });
  ...
}
Why streams?

    Handles large files efficiently (though package.json is small).

    Demonstrates streaming best practices.

    Allows attaching "error" and "finish" events directly.

package.json generator

name (my-project): 
version (1.0.0): 1.2.3
description: A sample CLI
entry point (index.js): 
test command (echo "Error: no test specified" && exit 1): 
git repository (URL): 
keywords (comma separated): cli, node, generator
author (ulrich): 
license (ISC): MIT

Preview package.json:
{
  "name": "my-project",
  "version": "1.2.3",
  "description": "A sample CLI",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": ["cli", "node", "generator"],
  "author": "ulrich",
  "license": "MIT"
}

Write package.json to current folder? (Y/n):
✅ File written to /path/to/package.json
📄 package.json content:
...



