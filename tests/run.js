// Runs the Python and the JavaScript tests side by side.
import { spawn } from 'node:child_process';

const jobs = [
  ['python3', ['tests/test_clean.py']],
  [process.execPath, ['--test', 'tests/numbers.test.js', 'tests/advice.test.js', 'tests/page.test.js']],
];
const codes = await Promise.all(
  jobs.map(
    ([command, args]) => new Promise((done) => spawn(command, args, { stdio: 'inherit' }).on('close', done)),
  ),
);
process.exit(codes.some(Boolean) ? 1 : 0);
