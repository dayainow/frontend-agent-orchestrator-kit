#!/usr/bin/env node

const path = require('path');
const args = process.argv.slice(2);
const { Plop, run } = require('plop');

Plop.prepare({
  cwd: args.cwd || process.cwd(),
  configPath: path.join(__dirname, 'plopfile.js'),
  require: args,
  completion: args.includes('--completion')
}, env => Plop.execute(env, (env) => {
  const options = {
    ...env,
    dest: process.cwd() // Allow passing dest to plop
  };
  return run(options, undefined, true);
}));
