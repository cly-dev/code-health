#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const scan_1 = require("./commands/scan");
const [, , command] = process.argv;
switch (command) {
    case 'scan':
        (0, scan_1.runScan)();
        break;
    default:
        console.log(`
          Usage:
            code-health scan [--fix]

          Options:
            --fix   Generate removal list for safe-to-delete files
      `);
}
