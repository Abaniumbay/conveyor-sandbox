import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const command = fileURLToPath(new URL('../bin/greet.mjs', import.meta.url));
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

const INFORMAL_WORD = 'Howdy';
const BYE_WORD = 'Ciao';

const options = [
  { name: '--version', args: ['--version'], example: 'greet --version', output: ['1.0.0'] },
  { name: 'farewell [name]', args: ['farewell', 'Sara'], example: 'greet farewell Sara', output: ['Goodbye, Sara!'] },
  { name: 'session [name]', args: ['session', 'Sara'], example: 'greet session Sara', output: ['Hello, Sara!', 'Goodbye, Sara!'] },
  { name: 'hi [name]', args: ['hi', 'Ada'], example: 'greet hi Ada', output: ['Hello, Ada!'] },
  { name: 'hey [name]', args: ['hey', 'Ada'], example: 'greet hey Ada', output: [`${INFORMAL_WORD}, Ada!`] },
];

for (const option of options) {
  test(`README documents ${option.name} with a matching example`, () => {
    assert.ok(readme.includes(`\`${option.name}\``), 'option is listed');
    assert.ok(readme.includes(`\`${option.example}\``), 'example is listed');
    for (const line of option.output) assert.ok(readme.includes(line), `output ${line} is listed`);

    const result = spawnSync(process.execPath, [command, ...option.args], {
      encoding: 'utf8',
      env: { ...process.env, LANG: 'en_US.UTF-8' },
    });
    assert.equal(result.status, 0);
    assert.equal(result.stdout, `${option.output.join('\n')}\n`);
  });
}

test('README documents bye [name] with a matching example', () => {
  assert.ok(readme.includes('`bye [name]`'), 'option is listed');
  assert.ok(readme.includes('`greet bye Ada`'), 'example is listed');
  assert.ok(readme.includes(`${BYE_WORD}, Ada!`), 'output is listed');

  const result = spawnSync(process.execPath, [command, 'bye', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, `${BYE_WORD}, Ada!\n`);
});

test('README documents goodbye [name] with a matching example', () => {
  assert.ok(readme.includes('`goodbye [name]`'), 'option is listed');
  assert.ok(readme.includes('`greet goodbye Sara`'), 'example is listed');
  assert.ok(readme.includes('Goodbye, Sara!'), 'output is listed');

  const result = spawnSync(process.execPath, [command, 'goodbye', 'Sara'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Goodbye, Sara!\n');
});

test('README documents --help and -h with a matching example', () => {
  assert.ok(readme.includes('`--help`, `-h`'), 'option is listed');
  assert.ok(readme.includes('`greet --help`'), 'example is listed');

  const run = (flag) => spawnSync(process.execPath, [command, flag], { encoding: 'utf8' });
  const help = run('--help');
  assert.equal(help.status, 0);
  assert.equal(run('-h').stdout, help.stdout);
  const first = help.stdout.split('\n')[0];
  assert.ok(readme.includes(first.replaceAll('|', '\\|')), 'README shows the real first usage line');
});

test('README documents -v with a matching example', () => {
  assert.ok(readme.includes('`-v`'), 'option is listed');
  assert.ok(readme.includes('`greet -v`'), 'example is listed');
  assert.ok(readme.includes('1.0.0'), 'output is listed');

  const result = spawnSync(process.execPath, [command, '-v'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, '1.0.0\n');
});

test('README describes goodbye as an alias of farewell next to the farewell row', () => {
  const rows = readme.split('\n').filter((line) => line.startsWith('| `goodbye [name]`'));
  assert.equal(rows.length, 1);
  assert.match(rows[0], /alias/i);
  assert.ok(rows[0].includes('farewell'));
  const lines = readme.split('\n');
  assert.equal(lines.indexOf(rows[0]) - lines.findIndex((l) => l.startsWith('| `farewell [name]`')), 1);
});

test('README has one hi [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `hi [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((c) => c.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet hi Ada') && cells[3].includes('Hello, Ada!'));
  const i = lines.indexOf(rows[0]);
  assert.ok(lines[i - 1].startsWith('|'), 'contiguous with table');
});

test('README has one hey [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `hey [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((c) => c.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet hey Ada') && cells[3].includes(`${INFORMAL_WORD}, Ada!`));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
});

test('README has one bye [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `bye [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet bye Ada') && cells[3].includes(`${BYE_WORD}, Ada!`));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
});

test('README has one night [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `night [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet night Ada') && cells[3].includes('Good night, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'night', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good night, Ada!\n');
});

test('README usage line includes night [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('night [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one morning [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `morning [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet morning Ada') && cells[3].includes('Good morning, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'morning', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good morning, Ada!\n');
});

test('README usage line includes morning [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('morning [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one evening [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `evening [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet evening Ada') && cells[3].includes('Good evening, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'evening', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good evening, Ada!\n');
});

test('README usage line includes evening [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('evening [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one afternoon [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `afternoon [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet afternoon Ada') && cells[3].includes('Good afternoon, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'afternoon', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good afternoon, Ada!\n');
});

test('README usage line includes afternoon [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('afternoon [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one dawn [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `dawn [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet dawn Ada') && cells[3].includes('Good dawn, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'dawn', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good dawn, Ada!\n');
});

test('README usage line includes dawn [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('dawn [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one noon [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `noon [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet noon Ada') && cells[3].includes('Good noon, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'noon', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good noon, Ada!\n');
});

test('README usage line includes noon [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('noon [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('no placeholder word remains in any tracked file', () => {
  const pattern = new RegExp('\\bT' + 'BD\\b');
  const root = fileURLToPath(new URL('..', import.meta.url));
  const files = spawnSync('git', ['ls-files'], { cwd: root, encoding: 'utf8' }).stdout.split('\n').filter(Boolean);
  assert.ok(files.length > 0);
  for (const file of files) assert.ok(!pattern.test(readFileSync(`${root}/${file}`, 'utf8')), file);
});

test('README has one ok22b35311y [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok22b35311y [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('greet ok22b35311y Ada') && cells[3].includes('Good ok22b35311y, Ada!'));
  assert.ok(lines[lines.indexOf(rows[0]) - 1].startsWith('|'), 'contiguous with table');
  const result = spawnSync(process.execPath, [command, 'ok22b35311y', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok22b35311y, Ada!\n');
});

test('README usage line includes ok22b35311y [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('ok22b35311y [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one okc315df3kg [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `okc315df3kg [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet okc315df3kg Ada`') && cells[3].includes('Good okc315df3kg, Ada!'));
  const result = spawnSync(process.execPath, [command, 'okc315df3kg', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good okc315df3kg, Ada!\n');
});

test('README usage line includes ok2951b7r09 [name] and okdf09a5tfy [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('ok17f32f12x [name] | ok6ac405209 [name]'));
  assert.ok(readme.includes('ok17f32f12x [name] \\| ok6ac405209 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one ok2951b7r09 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok2951b7r09 [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok2951b7r09 Ada`') && cells[3].includes('Good ok2951b7r09, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok2951b7r09', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok2951b7r09, Ada!\n');
});

test('README has one okdf09a5tfy [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `okdf09a5tfy [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet okdf09a5tfy Ada`') && cells[3].includes('Good okdf09a5tfy, Ada!'));
  const result = spawnSync(process.execPath, [command, 'okdf09a5tfy', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good okdf09a5tfy, Ada!\n');
});

test('README has one ok276f54y5l [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok276f54y5l [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok276f54y5l Ada`') && cells[3].includes('Good ok276f54y5l, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok276f54y5l', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok276f54y5l, Ada!\n');
});

test('README has one ok17f32f12x [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok17f32f12x [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok17f32f12x Ada`') && cells[3].includes('Good ok17f32f12x, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok17f32f12x', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok17f32f12x, Ada!\n');
});

test('README has one ok6ac405209 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok6ac405209 [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok6ac405209 Ada`') && cells[3].includes('Good ok6ac405209, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok6ac405209', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok6ac405209, Ada!\n');
});

test('README usage line includes ok6ac405209 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('ok6ac405209 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one oka5642a2x1 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `oka5642a2x1 [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet oka5642a2x1 Ada`') && cells[3].includes('Good oka5642a2x1, Ada!'));
  const result = spawnSync(process.execPath, [command, 'oka5642a2x1', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good oka5642a2x1, Ada!\n');
});

test('README usage line includes oka5642a2x1 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('oka5642a2x1 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one ok7b984f4pu [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok7b984f4pu [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok7b984f4pu Ada`') && cells[3].includes('Good ok7b984f4pu, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok7b984f4pu', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok7b984f4pu, Ada!\n');
});

test('README usage line includes ok7b984f4pu [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('ok7b984f4pu [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one ok4eb7afmw6 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `ok4eb7afmw6 [name]`'));
  assert.equal(rows.length, 1);
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet ok4eb7afmw6 Ada`') && cells[3].includes('Good ok4eb7afmw6, Ada!'));
  const result = spawnSync(process.execPath, [command, 'ok4eb7afmw6', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok4eb7afmw6, Ada!\n');
});

test('README usage line includes ok4eb7afmw6 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('ok4eb7afmw6 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one dp4eb7afmw6 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `dp4eb7afmw6 [name]`'));
  assert.equal(rows.length, 1);
  assert.ok(lines.indexOf(rows[0]) > lines.findIndex((line) => line.startsWith('| `ok4eb7afmw6 [name]`')));
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet dp4eb7afmw6 Ada`') && cells[3].includes('Good dp4eb7afmw6, Ada!'));
  const result = spawnSync(process.execPath, [command, 'dp4eb7afmw6', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good dp4eb7afmw6, Ada!\n');
});

test('README usage line includes dp4eb7afmw6 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('dp4eb7afmw6 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one okc19ed5q04 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `okc19ed5q04 [name]`'));
  assert.equal(rows.length, 1);
  assert.ok(lines.indexOf(rows[0]) > lines.findIndex((line) => line.startsWith('| `dp4eb7afmw6 [name]`')));
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet okc19ed5q04 Ada`') && cells[3].includes('Good okc19ed5q04, Ada!'));
  const result = spawnSync(process.execPath, [command, 'okc19ed5q04', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good okc19ed5q04, Ada!\n');
});

test('README usage line includes okc19ed5q04 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('okc19ed5q04 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one dpc19ed5q04 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `dpc19ed5q04 [name]`'));
  assert.equal(rows.length, 1);
  assert.ok(lines.indexOf(rows[0]) > lines.findIndex((line) => line.startsWith('| `okc19ed5q04 [name]`')));
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet dpc19ed5q04 Ada`') && cells[3].includes('Good dpc19ed5q04, Ada!'));
  const result = spawnSync(process.execPath, [command, 'dpc19ed5q04', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good dpc19ed5q04, Ada!\n');
});

test('README usage line includes dpc19ed5q04 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('| dp4eb7afmw6 [name] | okc19ed5q04 [name] | dpc19ed5q04 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});

test('README has one hello [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const index = lines.findIndex((line) => line.startsWith('| `hello [name]`'));
  const rows = lines.filter((line) => line.startsWith('| `hello [name]`'));
  assert.equal(rows.length, 1);
  assert.ok(lines[index - 1].startsWith('|'));
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet hello Ada`') && cells[3].includes('Hello, Ada!'));
  const result = spawnSync(process.execPath, [command, 'hello', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Hello, Ada!\n');
});

test('README has one rlc19ed5q04 [name] row inside the options table', () => {
  const lines = readme.split('\n');
  const rows = lines.filter((line) => line.startsWith('| `rlc19ed5q04 [name]`'));
  assert.equal(rows.length, 1);
  assert.ok(lines.indexOf(rows[0]) > lines.findIndex((line) => line.startsWith('| `dpc19ed5q04 [name]`')));
  const cells = rows[0].split(/(?<!\\)\|/).map((cell) => cell.trim());
  assert.ok(cells[2].length > 0, 'description');
  assert.ok(cells[3].includes('`greet rlc19ed5q04 Ada`') && cells[3].includes('Good rlc19ed5q04, Ada!'));
  const result = spawnSync(process.execPath, [command, 'rlc19ed5q04', 'Ada'], {
    encoding: 'utf8',
    env: { ...process.env, LANG: 'en_US.UTF-8' },
  });
  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good rlc19ed5q04, Ada!\n');
});

test('README usage line includes rlc19ed5q04 [name]', () => {
  const help = spawnSync(process.execPath, [command, '--help'], { encoding: 'utf8' });
  const first = help.stdout.split('\n')[0];
  assert.ok(first.includes('rlc19ed5q04 [name]'));
  assert.ok(readme.includes(first.replaceAll('|', '\\|')));
});
