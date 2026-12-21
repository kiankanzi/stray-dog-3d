// Builds the site and publishes the `dist` folder to the `gh-pages` branch, which GitHub Pages serves.
// Run it with `npm run deploy`.
import { execFileSync } from 'node:child_process';
import { rmSync, writeFileSync } from 'node:fs';

const shell = process.platform === 'win32';
const run = (cmd, args, cwd) => execFileSync(cmd, args, { stdio: 'inherit', cwd, shell });
const read = (cmd, args) => execFileSync(cmd, args, { encoding: 'utf8', shell }).trim();

const remote = read('git', ['remote', 'get-url', 'origin']);
const commit = read('git', ['rev-parse', '--short', 'HEAD']);
const name = read('git', ['config', 'user.name']);
const email = read('git', ['config', 'user.email']);

run('npm', ['run', 'check']);
run('npm', ['run', 'build']);

writeFileSync('dist/.nojekyll', '');
rmSync('dist/.git', { recursive: true, force: true });
run('git', ['init', '-q', '-b', 'gh-pages'], 'dist');
run('git', ['add', '-A'], 'dist');
run('git', ['-c', `user.name=${name}`, '-c', `user.email=${email}`, 'commit', '-q', '-m', `Publish the site built from ${commit}`], 'dist');
run('git', ['push', '-f', remote, 'gh-pages'], 'dist');
rmSync('dist/.git', { recursive: true, force: true });

console.log('Published. GitHub Pages usually updates within a minute or two.');
