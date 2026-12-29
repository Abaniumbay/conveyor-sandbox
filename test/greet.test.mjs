import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import test from 'node:test';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const INFORMAL_WORD = 'Howdy';
const BYE_WORD = 'Ciao';
const command = fileURLToPath(new URL('../bin/greet.mjs', import.meta.url));

test('exposes greet as a package command', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

  assert.equal(packageJson.bin.greet, 'bin/greet.mjs');
});

test('prints the package version with --version', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const result = run(['--version']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, `${packageJson.version}\n`);
  assert.equal(result.stderr, '');
});

test('--version is independent of cwd and locale', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const lang of ['fa_IR.UTF-8', 'en_US.UTF-8']) {
    const result = run(['--version'], lang, tmpdir());

    assert.equal(result.status, 0);
    assert.equal(result.stdout, `${packageJson.version}\n`);
    assert.equal(result.stderr, '');
  }
});

function run(args, lang = 'en_US.UTF-8', cwd = undefined) {
  return spawnSync(process.execPath, [command, ...args], {
    encoding: 'utf8',
    cwd,
    env: { ...process.env, LANG: lang },
  });
}

test('says farewell to a supplied name', () => {
  const result = run(['farewell', 'Ada']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Goodbye, Ada!\n');
  assert.equal(result.stderr, '');
});

test('says farewell without a name', () => {
  const result = run(['farewell']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Goodbye!\n');
  assert.equal(result.stderr, '');
});

test('rejects multiple names with a usage message', () => {
  const result = run(['farewell', 'Ada', 'Grace']);

  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /^Usage: greet farewell \[name\]\n$/);
});

test('starts a named session with a greeting followed by its farewell', () => {
  const result = run(['session', 'Ada']);
  const farewell = run(['farewell', 'Ada']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Hello, Ada!\nGoodbye, Ada!\n');
  assert.equal(result.stdout.slice('Hello, Ada!\n'.length), farewell.stdout);
  assert.equal(result.stderr, '');
  assert.equal(farewell.status, 0);
});

test('starts an unnamed session with the default greeting and farewell', () => {
  const result = run(['session']);
  const farewell = run(['farewell']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Hello, world!\nGoodbye!\n');
  assert.equal(result.stdout.slice('Hello, world!\n'.length), farewell.stdout);
  assert.equal(result.stderr, '');
  assert.equal(farewell.status, 0);
});

test('starts an empty-name session with the default greeting and farewell', () => {
  for (const name of ['', '   ']) {
    const result = run(['session', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Hello, world!\nGoodbye!\n');
    assert.equal(result.stderr, '');
  }
});

test('uses the Persian greeting for a named session when LANG is Persian', () => {
  const result = run(['session', 'Ada'], 'fa_IR.UTF-8');

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'سلام، Ada!\nGoodbye, Ada!\n');
  assert.equal(result.stderr, '');
});

test('rejects multiple session names with a usage message', () => {
  const result = run(['session', 'Ada', 'Grace']);

  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /^Usage: greet session \[name\]\n$/);
});

test('rejects an unknown subcommand with a usage message', () => {
  const result = run(['hullo']);

  assert.equal(result.status, 2);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /^Usage: greet farewell \[name\]\n$/);
});

test('prints usage to stdout with --help and -h', () => {
  const help = run(['--help']);
  const short = run(['-h']);

  assert.equal(help.status, 0);
  assert.match(help.stdout, /^Usage: greet/);
  assert.equal(help.stderr, '');
  assert.equal(short.status, 0);
  assert.equal(short.stdout, help.stdout);
  assert.equal(short.stderr, '');
});

test('usage text has one line per supported option', () => {
  const lines = run(['--help']).stdout.split('\n');

  for (const option of ['--help, -h', '--version', 'farewell [name]', 'goodbye [name]', 'session [name]', 'hi [name]', 'hey [name]', 'bye [name]', 'night [name]', 'morning [name]', 'evening [name]', 'afternoon [name]', 'dawn [name]', 'noon [name]', 'ok22b35311y [name]', 'okc315df3kg [name]', 'ok2951b7r09 [name]', 'okdf09a5tfy [name]', 'ok276f54y5l [name]', 'ok17f32f12x [name]', 'ok6ac405209 [name]', 'oka5642a2x1 [name]', 'ok7b984f4pu [name]', 'ok4eb7afmw6 [name]', 'okc19ed5q04 [name]']) {
    assert.equal(lines.slice(1).filter((line) => line.trim().startsWith(option)).length, 1, option);
  }
});

test('unknown options print usage to stderr and exit 1', () => {
  const help = run(['--help']);
  for (const args of [['--bogus'], ['--repeat', '2', 'Ada'], ['-x']]) {
    const result = run(args);

    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, help.stdout);
  }
});

test('--version wins over other arguments, wherever it appears', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const args of [['--version', 'farewell', 'Ada'], ['session', 'Ada', '--version'], ['farewell', '--version']]) {
    const result = run(args);
    assert.equal(result.status, 0, args.join(' '));
    assert.equal(result.stdout, `${packageJson.version}\n`);
    assert.equal(result.stderr, '');
  }
});

test('docs/reference.md lists the --version option', () => {
  const docs = readFileSync(new URL('../docs/reference.md', import.meta.url), 'utf8');

  assert.match(docs, /`greet`[^]*`--version`[^]*prints the package\s+version[^]*exits 0[^]*without greeting/);
});

test('prints the package version with -v', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  const result = run(['-v']);

  assert.equal(result.stdout, `${packageJson.version}\n`);
  assert.equal(result.stderr, '');
});

test('-v exits with status 0', () => {
  assert.equal(run(['-v']).status, 0);
});

test('-v matches --version independent of cwd and locale', () => {
  const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const lang of ['fa_IR.UTF-8', 'en_US.UTF-8']) {
    const short = run(['-v'], lang, tmpdir());
    const long = run(['--version'], lang, tmpdir());

    assert.equal(short.stdout, `${packageJson.version}\n`);
    assert.equal(short.stderr, '');
    assert.equal(short.stdout, long.stdout);
  }
});

test('-V is still an unknown option', () => {
  const result = run(['-V']);

  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.equal(result.stderr, run(['--help']).stdout);
});

test('--help lists -v on the --version line and in the usage line', () => {
  const lines = run(['--help']).stdout.split('\n');

  assert.equal(lines.slice(1).filter((line) => /^--version, -v(\s|$)/.test(line.trim())).length, 1);
  assert.match(lines[0], /^Usage: greet /);
  assert.match(lines[0], /\| -v \|/);
});

test('docs/reference.md mentions -v as the short form of --version', () => {
  const docs = readFileSync(new URL('../docs/reference.md', import.meta.url), 'utf8');

  assert.match(docs, /`--version`[^]*`-v`/);
});

test('goodbye prints the unnamed and named farewell', () => {
  const bare = run(['goodbye']);
  assert.equal(bare.status, 0);
  assert.equal(bare.stdout, 'Goodbye!\n');
  assert.equal(bare.stderr, '');
  const named = run(['goodbye', 'Ada']);
  assert.equal(named.status, 0);
  assert.equal(named.stdout, 'Goodbye, Ada!\n');
  assert.equal(named.stderr, '');
});

test('goodbye is identical to farewell in every locale and for any name', () => {
  for (const lang of ['fa_IR.UTF-8', 'en_US.UTF-8']) {
    const a = run(['goodbye'], lang);
    const b = run(['farewell'], lang);
    assert.deepEqual([a.status, a.stdout, a.stderr], [b.status, b.stdout, b.stderr]);
    assert.equal(a.stdout, 'Goodbye!\n');
  }
  for (const name of ['Ada', '', '   ']) {
    const a = run(['goodbye', name]);
    const b = run(['farewell', name]);
    assert.deepEqual([a.status, a.stdout, a.stderr], [b.status, b.stdout, b.stderr]);
  }
});

test('--version wins over goodbye', () => {
  const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  for (const args of [['goodbye', '--version'], ['--version', 'goodbye']]) {
    const result = run(args);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, `${version}\n`);
    assert.equal(result.stderr, '');
  }
});

test('help lists goodbye as an alias right after farewell', () => {
  const lines = run(['--help']).stdout.split('\n');
  const rest = lines.slice(1);
  const goodbye = rest.filter((l) => l.trim().startsWith('goodbye [name]'));
  assert.equal(goodbye.length, 1);
  assert.match(goodbye[0], /alias/i);
  assert.match(goodbye[0], /farewell/);
  const f = lines.findIndex((l, i) => i > 0 && l.trim().startsWith('farewell [name]'));
  const g = lines.findIndex((l, i) => i > 0 && l.trim().startsWith('goodbye [name]'));
  assert.equal(g - f, 1);
  assert.ok(!lines.slice(f, g).some((l) => l.trim().startsWith('session [name]')));
});

test('usage synopsis names goodbye', () => {
  const first = run(['--help']).stdout.split('\n')[0];
  assert.match(first, /^Usage: greet/);
  for (const part of ['farewell [name]', 'goodbye [name]', '| -v |', 'session [name]', 'hi [name]', 'hey [name]', 'bye [name]', 'night [name]', 'morning [name]', 'evening [name]', 'afternoon [name]', 'dawn [name]', 'noon [name]', 'ok22b35311y [name]', 'okc315df3kg [name]', 'ok2951b7r09 [name]', 'okdf09a5tfy [name]', 'ok276f54y5l [name]', 'ok17f32f12x [name]', 'ok6ac405209 [name]', 'oka5642a2x1 [name]', 'ok7b984f4pu [name]', 'ok4eb7afmw6 [name]', 'okc19ed5q04 [name]']) assert.ok(first.includes(part), part);
});

test('goodbye with too many names and unknown words use the farewell usage', () => {
  const a = run(['goodbye', 'Ada', 'Grace']);
  const b = run(['farewell', 'Ada', 'Grace']);
  assert.equal(a.status, 2);
  assert.equal(a.stdout, '');
  assert.match(a.stderr, /^Usage: greet farewell \[name\]\n$/);
  assert.deepEqual([a.status, a.stdout, a.stderr], [b.status, b.stdout, b.stderr]);
  for (const word of ['goodbyes', 'Goodbye', 'hullo']) {
    const r = run([word]);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.equal(r.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('hi greets the default and a given name', () => {
  for (const [args, out] of [[['hi'], 'Hello, world!\n'], [['hi', 'Ada'], 'Hello, Ada!\n'], [['hi', ''], 'Hello, world!\n'], [['hi', '   '], 'Hello, world!\n']]) {
    const r = run(args);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, out);
    assert.equal(r.stderr, '');
  }
});

test('hi equals the first line of session in every locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    for (const extra of [[], ['Ada']]) {
      const a = run(['hi', ...extra], lang);
      const b = run(['session', ...extra], lang);
      assert.equal(a.status, 0);
      assert.equal(a.stderr, '');
      assert.equal(a.stdout, `${b.stdout.split('\n')[0]}\n`);
    }
  }
  assert.equal(run(['hi', 'Ada'], 'fa_IR.UTF-8').stdout, 'سلام، Ada!\n');
});

test('hi with too many names or a different spelling prints usage and exits 2', () => {
  for (const args of [['hi', 'Ada', 'Grace'], ['hullo'], ['hi!'], ['Hi']]) {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.match(r.stderr, /^Usage: greet/);
  }
});

test('bare greet prints usage to stderr and exits 2', () => {
  const r = run([]);
  assert.equal(r.status, 2);
  assert.equal(r.stdout, '');
  assert.equal(r.stderr, 'Usage: greet farewell [name]\n');
});

test('help lists hi once with a description and keeps -h and unknown option output', () => {
  const help = run(['--help']);
  const rows = help.stdout.split('\n').slice(1).filter((l) => l.trim().startsWith('hi [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('hi [name]'.length).trim().length > 0);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stdout, '');
  assert.equal(bogus.stderr, help.stdout);
});

test('hey greets the default and a given name informally', () => {
  for (const [args, name] of [[['hey'], 'world'], [['hey', ''], 'world'], [['hey', '   '], 'world'], [['hey', 'Ada'], 'Ada'], [['hey', '  Ada  '], 'Ada']]) {
    const r = run(args);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, `${INFORMAL_WORD}, ${name}!\n`);
    assert.equal(r.stderr, '');
  }
  assert.notEqual(run(['hey']).stdout, run(['hi']).stdout);
  assert.equal(run(['hi']).stdout, 'Hello, world!\n');
});

test('help lists hey once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  assert.ok(lines[0].includes('hey [name]'));
  const rows = lines.slice(1).filter((l) => l.trim().startsWith('hey [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('hey [name]'.length).trim().length > 0);
  assert.equal(run(['-h']).stdout, help.stdout);
  assert.equal(run(['--bogus']).stderr, help.stdout);
});

test('existing commands keep their output next to hey', () => {
  for (const [args, out] of [[['hi'], 'Hello, world!\n'], [['hi', 'Ada'], 'Hello, Ada!\n'], [['farewell'], 'Goodbye!\n'], [['goodbye', 'Ada'], 'Goodbye, Ada!\n'], [['session', 'Ada'], 'Hello, Ada!\nGoodbye, Ada!\n'], [['--version'], '1.0.0\n'], [['-v'], '1.0.0\n']]) {
    const r = run(args);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, out);
    assert.equal(r.stderr, '');
  }
});

test('hey error paths and --version precedence', () => {
  for (const args of [['hullo'], ['Hey'], ['heys'], []]) {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.equal(r.stdout, '');
    assert.equal(r.stderr, 'Usage: greet farewell [name]\n');
  }
  const many = run(['hey', 'Ada', 'Grace']);
  assert.equal(many.status, 2);
  assert.equal(many.stdout, '');
  assert.match(many.stderr, /^Usage: greet/);
  for (const args of [['hey', '--version'], ['--version', 'hey']]) {
    const r = run(args);
    assert.equal(r.status, 0);
    assert.equal(r.stdout, '1.0.0\n');
    assert.equal(r.stderr, '');
  }
});

test('bye says goodbye to the default name', () => {
  const result = run(['bye']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, `${BYE_WORD}, world!\n`);
  assert.equal(result.stderr, '');
});

test('bye word is one of the approved words and prefixes its output', () => {
  const result = run(['bye']);

  assert.ok(['Bye', 'Ciao'].includes(BYE_WORD));
  assert.ok(result.stdout.startsWith(`${BYE_WORD}, `));
});

test('bye treats blank names as the default name', () => {
  for (const name of ['', '   ']) {
    const result = run(['bye', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, `${BYE_WORD}, world!\n`);
    assert.equal(result.stderr, '');
  }
});

test('bye says goodbye to a supplied name using the default word', () => {
  const named = run(['bye', 'Ada']);
  const bare = run(['bye']);

  assert.equal(named.status, 0);
  assert.equal(named.stdout, `${BYE_WORD}, Ada!\n`);
  assert.equal(named.stderr, '');
  assert.equal(named.stdout.split(',')[0], bare.stdout.split(',')[0]);
});

test('bye trims a supplied name', () => {
  const result = run(['bye', '  Ada  ']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, `${BYE_WORD}, Ada!\n`);
  assert.equal(result.stderr, '');
});

test('bye rejects extra names and non-exact spellings', () => {
  for (const args of [['bye', 'Ada', 'Grace'], ['Bye'], ['byes']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /^Usage: greet/);
  }
});

test('--version wins over bye', () => {
  for (const args of [['bye', '--version'], ['--version', 'bye']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
    assert.equal(result.stderr, '');
  }
});

test('help lists bye once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('bye [name]'));

  assert.ok(lines[0].startsWith('Usage: greet'));
  assert.ok(lines[0].includes('bye [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('bye [name]'.length).trim().length > 0);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('night says good night to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['night'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good night, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('night treats blank names as the default name', () => {
  for (const name of ['', '   ']) {
    const result = run(['night', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good night, world!\n');
  }
});

test('night says good night to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['night', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good night, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('night rejects extra names and non-exact spellings', () => {
  for (const args of [['night', 'Ada', 'Grace'], ['Night'], ['nights']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over night', () => {
  for (const args of [['night', '--version'], ['--version', 'night']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists night once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('night [name]'));

  assert.ok(lines[0].includes('bye [name] | night [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('night [name]'.length).trim().length > 0);
  assert.ok(lines.findIndex((l) => l.trim().startsWith('night [name]')) > lines.findIndex((l) => l.trim().startsWith('bye [name]')));
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('morning says good morning to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['morning'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good morning, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('morning treats blank names as the default name', () => {
  for (const name of ['', '   ']) {
    const result = run(['morning', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good morning, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('morning says good morning to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['morning', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good morning, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('morning rejects extra names and non-exact spellings', () => {
  for (const args of [['morning', 'Ada', 'Grace'], ['Morning'], ['MORNING'], ['mornings']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over morning', () => {
  for (const args of [['morning', '--version'], ['--version', 'morning']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists morning once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('morning [name]'));

  assert.ok(lines[0].includes('night [name] | morning [name]'));
  assert.equal(lines[0].split('morning [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('morning [name]'.length).trim().length > 0);
  assert.ok(lines.findIndex((l) => l.trim().startsWith('morning [name]')) > lines.findIndex((l) => l.trim().startsWith('night [name]')));
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('evening says good evening to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['evening'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good evening, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('evening treats blank names as the default name', () => {
  for (const name of ['', '   ']) {
    const result = run(['evening', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good evening, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('evening says good evening to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['evening', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good evening, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('evening rejects extra names and non-exact spellings', () => {
  for (const args of [['evening', 'Ada', 'Grace'], ['Evening'], ['EVENING'], ['evenings']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over evening', () => {
  for (const args of [['evening', '--version'], ['--version', 'evening']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists evening once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('evening [name]'));

  assert.ok(lines[0].includes('morning [name] | evening [name]'));
  assert.equal(lines[0].split('evening [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('evening [name]'.length).trim().length > 0);
  assert.ok(lines.findIndex((l) => l.trim().startsWith('evening [name]')) > lines.findIndex((l) => l.trim().startsWith('morning [name]')));
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('afternoon says good afternoon to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['afternoon'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good afternoon, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('afternoon treats blank names as the default name', () => {
  for (const name of ['', '   ']) {
    const result = run(['afternoon', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good afternoon, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('afternoon says good afternoon to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['afternoon', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good afternoon, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('afternoon rejects extra names and non-exact spellings', () => {
  for (const args of [['afternoon', 'Ada', 'Grace'], ['Afternoon'], ['AFTERNOON'], ['afternoons']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over afternoon', () => {
  for (const args of [['afternoon', '--version'], ['--version', 'afternoon']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists afternoon once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('afternoon [name]'));

  assert.equal(help.status, 0);
  assert.ok(lines[0].includes('evening [name] | afternoon [name]'));
  assert.equal(lines[0].split('afternoon [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('afternoon [name]'.length).trim().length > 0);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('dawn says good dawn to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['dawn'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dawn, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('dawn treats blank names as the default name', () => {
  for (const name of ['', ' ', '   ']) {
    const result = run(['dawn', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dawn, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('dawn says good dawn to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['dawn', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dawn, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('dawn rejects extra names and non-exact spellings', () => {
  for (const args of [['dawn', 'Ada', 'extra'], ['Dawn'], ['DAWN'], ['dawns']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over dawn', () => {
  for (const args of [['dawn', '--version'], ['--version', 'dawn']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists dawn once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('dawn [name]'));
  const afternoonIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('afternoon [name]'));

  assert.equal(help.status, 0);
  assert.ok(lines[0].includes('afternoon [name] | dawn [name]'));
  assert.equal(lines[0].split('dawn [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('dawn [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > afternoonIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('noon says good noon to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['noon'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good noon, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('noon treats blank names as the default name', () => {
  for (const name of ['', ' ', '   ']) {
    const result = run(['noon', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good noon, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('noon says good noon to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['noon', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good noon, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('noon rejects extra names and non-exact spellings', () => {
  for (const args of [['noon', 'Ada', 'extra'], ['Noon'], ['NOON'], ['noons']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over noon', () => {
  for (const args of [['noon', '--version'], ['--version', 'noon']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists noon once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('noon [name]'));
  const dawnIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('dawn [name]'));

  assert.equal(help.status, 0);
  assert.ok(lines[0].includes('dawn [name] | noon [name]'));
  assert.equal(lines[0].split(' | noon [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('noon [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > dawnIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('ok22b35311y says good ok22b35311y to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['ok22b35311y'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok22b35311y, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok22b35311y treats blank names as the default name', () => {
  for (const name of [' ', '', '   ']) {
    const result = run(['ok22b35311y', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok22b35311y, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok22b35311y says good ok22b35311y to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok22b35311y', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok22b35311y, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok22b35311y rejects extra names and non-exact spellings', () => {
  for (const args of [['ok22b35311y', 'Ada', 'extra'], ['OK22B35311Y'], ['ok22b35311ys']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok22b35311y', () => {
  for (const args of [['ok22b35311y', '--version'], ['--version', 'ok22b35311y']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists ok22b35311y once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok22b35311y [name]'));
  const noonIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('noon [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok22b35311y [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok22b35311y [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > noonIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('okc315df3kg says good okc315df3kg to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['okc315df3kg'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okc315df3kg, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('okc315df3kg treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t']) {
    const result = run(['okc315df3kg', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okc315df3kg, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('okc315df3kg says good okc315df3kg to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['okc315df3kg', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okc315df3kg, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('okc315df3kg rejects extra names and non-exact spellings', () => {
  for (const args of [['okc315df3kg', 'Ada', 'extra'], ['OKC315DF3KG'], ['okc315df3kgs']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over okc315df3kg', () => {
  for (const args of [['okc315df3kg', '--version'], ['--version', 'okc315df3kg']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists okc315df3kg once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('okc315df3kg [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok22b35311y [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('okc315df3kg [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('okc315df3kg [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('ok2951b7r09 says good ok2951b7r09 to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['ok2951b7r09'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok2951b7r09, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok2951b7r09 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t']) {
    const result = run(['ok2951b7r09', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok2951b7r09, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok2951b7r09 says good ok2951b7r09 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok2951b7r09', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok2951b7r09, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok2951b7r09 rejects extra names and non-exact spellings', () => {
  for (const args of [['ok2951b7r09', 'Ada', 'extra'], ['OK2951B7R09'], ['ok2951b7r09s']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok2951b7r09', () => {
  for (const args of [['ok2951b7r09', '--version'], ['--version', 'ok2951b7r09']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists ok2951b7r09 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok2951b7r09 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('okc315df3kg [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok2951b7r09 [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok2951b7r09 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('okdf09a5tfy says good okdf09a5tfy to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['okdf09a5tfy'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okdf09a5tfy, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('okdf09a5tfy treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['okdf09a5tfy', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okdf09a5tfy, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('okdf09a5tfy says good okdf09a5tfy to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['okdf09a5tfy', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okdf09a5tfy, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('okdf09a5tfy rejects extra names and non-exact spellings', () => {
  for (const args of [['okdf09a5tfy', 'Ada', 'extra'], ['OKDF09A5TFY'], ['okdf09a5tfys']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over okdf09a5tfy', () => {
  for (const args of [['okdf09a5tfy', '--version'], ['--version', 'okdf09a5tfy']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists okdf09a5tfy once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('okdf09a5tfy [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok2951b7r09 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('okdf09a5tfy [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('okdf09a5tfy [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('existing commands and error paths are unchanged', () => {
  for (const [args, out] of [[['farewell'], 'Goodbye!\n'], [['bye', 'Ada'], 'Ciao, Ada!\n'], [['hey'], 'Howdy, world!\n'], [['hi'], 'Hello, world!\n']]) {
    const r = run(args, 'en_US.UTF-8');
    assert.equal(r.status, 0);
    assert.equal(r.stdout, out);
  }
  for (const args of [[], ['bogus']]) {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.equal(r.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('ok276f54y5l says good ok276f54y5l to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['ok276f54y5l'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok276f54y5l, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok276f54y5l treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['ok276f54y5l', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok276f54y5l, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok276f54y5l says good ok276f54y5l to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok276f54y5l', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok276f54y5l, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok276f54y5l rejects extra names and non-exact spellings', () => {
  for (const args of [['ok276f54y5l', 'Ada', 'extra'], ['OK276F54Y5L'], ['ok276f54y5ls']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok276f54y5l', () => {
  for (const args of [['ok276f54y5l', '--version'], ['--version', 'ok276f54y5l']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
});

test('help lists ok276f54y5l once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok276f54y5l [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('okdf09a5tfy [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok276f54y5l [name]').length - 1, 1);
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok276f54y5l [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('existing commands and error paths are unchanged', () => {
  for (const [args, out] of [[['farewell'], 'Goodbye!\n'], [['bye', 'Ada'], 'Ciao, Ada!\n'], [['hey'], 'Howdy, world!\n'], [['hi'], 'Hello, world!\n']]) {
    const r = run(args, 'en_US.UTF-8');
    assert.equal(r.status, 0);
    assert.equal(r.stdout, out);
  }
  for (const args of [[], ['bogus']]) {
    const r = run(args);
    assert.equal(r.status, 2);
    assert.equal(r.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('ok17f32f12x says good ok17f32f12x to the default name in any locale', () => {
  for (const lang of ['en_US.UTF-8', 'fa_IR.UTF-8']) {
    const result = run(['ok17f32f12x'], lang);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok17f32f12x, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok17f32f12x treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['ok17f32f12x', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok17f32f12x, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok17f32f12x says good ok17f32f12x to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok17f32f12x', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok17f32f12x, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok17f32f12x rejects extra names and non-exact spellings', () => {
  for (const args of [['ok17f32f12x', 'Ada', 'extra'], ['OK17F32F12X'], ['ok17f32f12xs'], ['bogus'], []]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok17f32f12x and ok276f54y5l is unchanged', () => {
  for (const args of [['ok17f32f12x', '--version'], ['--version', 'ok17f32f12x']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['ok276f54y5l', 'Ada']).stdout, 'Good ok276f54y5l, Ada!\n');
});

test('help lists ok17f32f12x once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok17f32f12x [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok276f54y5l [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok17f32f12x [name]').length - 1, 1);
  assert.ok(lines[0].includes('| ok17f32f12x [name] | ok6ac405209 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok17f32f12x [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('ok6ac405209 says good ok6ac405209 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok6ac405209', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok6ac405209, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok6ac405209 says good ok6ac405209 to the default name', () => {
  const result = run(['ok6ac405209']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok6ac405209, world!\n');
  assert.equal(result.stderr, '');
});

test('ok6ac405209 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['ok6ac405209', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok6ac405209, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok6ac405209 rejects extra names and non-exact spellings', () => {
  for (const args of [['ok6ac405209', 'Ada', 'extra'], ['OK6AC405209'], ['ok6ac405209s'], ['ok6ac40520']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok6ac405209 and ok17f32f12x is unchanged', () => {
  for (const args of [['ok6ac405209', '--version'], ['--version', 'ok6ac405209']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['ok17f32f12x', 'Ada']).stdout, 'Good ok17f32f12x, Ada!\n');
});

test('help lists ok6ac405209 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok6ac405209 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok17f32f12x [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok6ac405209 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| ok17f32f12x [name] | ok6ac405209 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok6ac405209 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('oka5642a2x1 says good oka5642a2x1 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['oka5642a2x1', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good oka5642a2x1, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('oka5642a2x1 says good oka5642a2x1 to the default name', () => {
  const result = run(['oka5642a2x1']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good oka5642a2x1, world!\n');
  assert.equal(result.stderr, '');
});

test('oka5642a2x1 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['oka5642a2x1', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good oka5642a2x1, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('oka5642a2x1 rejects extra names and non-exact spellings', () => {
  for (const args of [['oka5642a2x1', 'Ada', 'extra'], ['OKA5642A2X1'], ['oka5642a2x1s'], ['oka5642a2x']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over oka5642a2x1 and ok6ac405209 is unchanged', () => {
  for (const args of [['oka5642a2x1', '--version'], ['--version', 'oka5642a2x1']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['ok6ac405209', 'Ada']).stdout, 'Good ok6ac405209, Ada!\n');
});

test('help lists oka5642a2x1 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('oka5642a2x1 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok6ac405209 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('oka5642a2x1 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| ok6ac405209 [name] | oka5642a2x1 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('oka5642a2x1 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('ok7b984f4pu says good ok7b984f4pu to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok7b984f4pu', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok7b984f4pu, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok7b984f4pu says good ok7b984f4pu to the default name', () => {
  const result = run(['ok7b984f4pu']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok7b984f4pu, world!\n');
  assert.equal(result.stderr, '');
});

test('ok7b984f4pu treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['ok7b984f4pu', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok7b984f4pu, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok7b984f4pu rejects extra names and non-exact spellings', () => {
  for (const args of [['ok7b984f4pu', 'Ada', 'extra'], ['OK7B984F4PU'], ['ok7b984f4pus'], ['ok7b984f4p']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok7b984f4pu and oka5642a2x1 is unchanged', () => {
  for (const args of [['ok7b984f4pu', '--version'], ['--version', 'ok7b984f4pu']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['oka5642a2x1', 'Ada']).stdout, 'Good oka5642a2x1, Ada!\n');
});

test('help lists ok7b984f4pu once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok7b984f4pu [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('oka5642a2x1 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok7b984f4pu [name]').length - 1, 1);
  assert.ok(lines[0].includes('| oka5642a2x1 [name] | ok7b984f4pu [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok7b984f4pu [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('ok4eb7afmw6 says good ok4eb7afmw6 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['ok4eb7afmw6', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok4eb7afmw6, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok4eb7afmw6 says good ok4eb7afmw6 to the default name', () => {
  const result = run(['ok4eb7afmw6']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good ok4eb7afmw6, world!\n');
  assert.equal(result.stderr, '');
});

test('ok4eb7afmw6 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['ok4eb7afmw6', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good ok4eb7afmw6, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('ok4eb7afmw6 rejects extra names and non-exact spellings', () => {
  for (const args of [['ok4eb7afmw6', 'Ada', 'extra'], ['OK4EB7AFMW6'], ['ok4eb7afmw6s'], ['ok4eb7afmw']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over ok4eb7afmw6 and ok7b984f4pu is unchanged', () => {
  for (const args of [['ok4eb7afmw6', '--version'], ['--version', 'ok4eb7afmw6']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['ok7b984f4pu', 'Ada']).stdout, 'Good ok7b984f4pu, Ada!\n');
});

test('help lists ok4eb7afmw6 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('ok4eb7afmw6 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok7b984f4pu [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('ok4eb7afmw6 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| ok7b984f4pu [name] | ok4eb7afmw6 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('ok4eb7afmw6 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('dp4eb7afmw6 says good dp4eb7afmw6 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['dp4eb7afmw6', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dp4eb7afmw6, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('dp4eb7afmw6 says good dp4eb7afmw6 to the default name', () => {
  const result = run(['dp4eb7afmw6']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good dp4eb7afmw6, world!\n');
  assert.equal(result.stderr, '');
});

test('dp4eb7afmw6 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['dp4eb7afmw6', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dp4eb7afmw6, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('dp4eb7afmw6 rejects extra names and non-exact spellings', () => {
  for (const args of [['dp4eb7afmw6', 'Ada', 'extra'], ['DP4EB7AFMW6'], ['dp4eb7afmw6s'], ['dp4eb7afmw']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over dp4eb7afmw6 and neighbours are unchanged', () => {
  for (const args of [['dp4eb7afmw6', '--version'], ['--version', 'dp4eb7afmw6']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['ok7b984f4pu', 'Ada']).stdout, 'Good ok7b984f4pu, Ada!\n');
  assert.equal(run(['dawn', 'Ada']).stdout, 'Good dawn, Ada!\n');
});

test('help lists dp4eb7afmw6 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('dp4eb7afmw6 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('ok4eb7afmw6 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('dp4eb7afmw6 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| ok4eb7afmw6 [name] | dp4eb7afmw6 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('dp4eb7afmw6 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('okc19ed5q04 says good okc19ed5q04 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['okc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okc19ed5q04, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('okc19ed5q04 says good okc19ed5q04 to the default name', () => {
  const result = run(['okc19ed5q04']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good okc19ed5q04, world!\n');
  assert.equal(result.stderr, '');
});

test('okc19ed5q04 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['okc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good okc19ed5q04, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('okc19ed5q04 rejects extra names and non-exact spellings', () => {
  for (const args of [['okc19ed5q04', 'Ada', 'extra'], ['OKC19ED5Q04'], ['okc19ed5q04s'], ['okc19ed5q0']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over okc19ed5q04 and neighbours are unchanged', () => {
  for (const args of [['okc19ed5q04', '--version'], ['--version', 'okc19ed5q04']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['dp4eb7afmw6', 'Ada']).stdout, 'Good dp4eb7afmw6, Ada!\n');
  assert.equal(run(['dawn', 'Ada']).stdout, 'Good dawn, Ada!\n');
});

test('help lists okc19ed5q04 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('okc19ed5q04 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('dp4eb7afmw6 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('okc19ed5q04 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| dp4eb7afmw6 [name] | okc19ed5q04 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('okc19ed5q04 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('dpc19ed5q04 says good dpc19ed5q04 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['dpc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dpc19ed5q04, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('dpc19ed5q04 says good dpc19ed5q04 to the default name', () => {
  const result = run(['dpc19ed5q04']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good dpc19ed5q04, world!\n');
  assert.equal(result.stderr, '');
});

test('dpc19ed5q04 treats blank names as the default name', () => {
  for (const name of [' ', '', '   ', '\t', '\n']) {
    const result = run(['dpc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good dpc19ed5q04, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('dpc19ed5q04 rejects extra names and non-exact spellings', () => {
  for (const args of [['dpc19ed5q04', 'Ada', 'extra'], ['DPC19ED5Q04'], ['dpc19ed5q04s'], ['dpc19ed5q0']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('help lists dpc19ed5q04 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('dpc19ed5q04 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('okc19ed5q04 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('dpc19ed5q04 [name]').length - 1, 1);
  assert.ok(lines[0].includes('| okc19ed5q04 [name] | dpc19ed5q04 [name]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('dpc19ed5q04 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('opc19ed5q04 says good opc19ed5q04 to a supplied name and trims it', () => {
  for (const name of ['Ada', '  Ada  ']) {
    const result = run(['opc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good opc19ed5q04, Ada!\n');
    assert.equal(result.stderr, '');
  }
});

test('opc19ed5q04 says good opc19ed5q04 to the default name', () => {
  const result = run(['opc19ed5q04']);

  assert.equal(result.status, 0);
  assert.equal(result.stdout, 'Good opc19ed5q04, world!\n');
  assert.equal(result.stderr, '');
});

test('opc19ed5q04 treats blank names as the default name', () => {
  for (const name of [' ', '   ', '']) {
    const result = run(['opc19ed5q04', name]);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, 'Good opc19ed5q04, world!\n');
    assert.equal(result.stderr, '');
  }
});

test('opc19ed5q04 rejects extra names and non-exact spellings', () => {
  for (const args of [['opc19ed5q04', 'Ada', 'extra'], ['OPC19ED5Q04'], ['opc19ed5q04s'], ['opc19ed5q0']]) {
    const result = run(args);

    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});

test('--version wins over opc19ed5q04 and neighbours are unchanged', () => {
  for (const args of [['opc19ed5q04', '--version'], ['--version', 'opc19ed5q04']]) {
    const result = run(args);

    assert.equal(result.status, 0);
    assert.equal(result.stdout, '1.0.0\n');
  }
  assert.equal(run(['dp4eb7afmw6', 'Ada']).stdout, 'Good dp4eb7afmw6, Ada!\n');
  assert.equal(run(['dawn', 'Ada']).stdout, 'Good dawn, Ada!\n');
});

test('help lists opc19ed5q04 once with a description and the synopsis', () => {
  const help = run(['--help']);
  const lines = help.stdout.split('\n');
  const rows = lines.slice(1).filter((line) => line.trim().startsWith('opc19ed5q04 [name]'));
  const prevIndex = lines.findIndex((line, i) => i > 0 && line.trim().startsWith('dpc19ed5q04 [name]'));

  assert.equal(help.status, 0);
  assert.equal(lines[0].split('opc19ed5q04 [name]').length - 1, 1);
  assert.ok(lines[0].endsWith('| dpc19ed5q04 [name] | opc19ed5q04 [name]]'));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].trim().slice('opc19ed5q04 [name]'.length).trim().length > 0);
  assert.ok(lines.indexOf(rows[0]) > prevIndex);
  assert.equal(run(['-h']).stdout, help.stdout);
  const bogus = run(['--bogus']);
  assert.equal(bogus.status, 1);
  assert.equal(bogus.stderr, help.stdout);
});

test('hello greets by name, trims, and defaults to world', () => {
  for (const [args, out] of [[['hello', 'Ada'], 'Hello, Ada!\n'], [['hello', '  Ada  '], 'Hello, Ada!\n'], [['hello'], 'Hello, world!\n']]) {
    const result = run(args);
    assert.equal(result.status, 0);
    assert.equal(result.stdout, out);
    assert.equal(result.stderr, '');
  }
});

test('hello treats blank names like hi', () => {
  for (const name of ['', ' ', '   ', '\t', '\n']) {
    const hello = run(['hello', name]);
    assert.equal(hello.status, 0);
    assert.equal(hello.stdout, 'Hello, world!\n');
    assert.equal(hello.stderr, '');
    const hi = run(['hi', name]);
    assert.deepEqual([hello.status, hello.stdout, hello.stderr], [hi.status, hi.stdout, hi.stderr]);
  }
});

test('hello with too many names uses the same usage error as hi', () => {
  const hi = run(['hi', 'Ada', 'Grace']);
  for (const args of [['hello', 'Ada', 'Grace'], ['hello', 'Ada', 'Grace', 'Linus']]) {
    const result = run(args);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
    assert.deepEqual([result.status, result.stdout, result.stderr], [hi.status, hi.stdout, hi.stderr]);
  }
});

test('only the exact spelling hello is accepted', () => {
  for (const args of [['Hello'], ['HELLO', 'Ada'], ['hellos'], ['hell']]) {
    const result = run(args);
    assert.equal(result.status, 2);
    assert.equal(result.stdout, '');
    assert.equal(result.stderr, 'Usage: greet farewell [name]\n');
  }
});
