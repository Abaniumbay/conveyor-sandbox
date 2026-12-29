#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { greeting } from './greeting.mjs';

const INFORMAL_WORD = 'Howdy';
const BYE_WORD = 'Ciao';
const args = process.argv.slice(2);
const command = args[0];
const name = args[1];
const usage = `Usage: greet ${command === 'session' ? 'session' : 'farewell'} [name]`;
const helpText = `Usage: greet [--help | -h | --version | -v | farewell [name] | goodbye [name] | session [name] | hi [name] | hey [name] | bye [name] | night [name] | morning [name] | evening [name] | afternoon [name] | dawn [name] | noon [name] | ok22b35311y [name] | okc315df3kg [name] | ok2951b7r09 [name] | okdf09a5tfy [name] | ok276f54y5l [name] | ok17f32f12x [name] | ok6ac405209 [name] | oka5642a2x1 [name] | ok7b984f4pu [name] | ok4eb7afmw6 [name] | dp4eb7afmw6 [name] | okc19ed5q04 [name] | dpc19ed5q04 [name] | opc19ed5q04 [name]]
  --help, -h       Print this usage text.
  --version, -v    Print the package version.
  farewell [name]  Print a goodbye, optionally to a name.
  goodbye [name]   Alias of farewell.
  session [name]   Print a greeting followed by a goodbye.
  hi [name]        Print a greeting, optionally to a name.
  hey [name]       Print an informal greeting, optionally to a name.
  bye [name]       Print a short goodbye, optionally to a name.
  night [name]     Print a good night, optionally to a name.
  morning [name]   Print a good morning, optionally to a name.
  evening [name]   Print a good evening, optionally to a name.
  afternoon [name] Print a good afternoon, optionally to a name.
  dawn [name]      Print a good dawn, optionally to a name.
  noon [name]      Print a good noon, optionally to a name.
  ok22b35311y [name] Print a good ok22b35311y, optionally to a name.
  okc315df3kg [name] Print a good okc315df3kg, optionally to a name.
  ok2951b7r09 [name] Print a good ok2951b7r09, optionally to a name.
  okdf09a5tfy [name] Print a good okdf09a5tfy, optionally to a name.
  ok276f54y5l [name] Print a good ok276f54y5l, optionally to a name.
  ok17f32f12x [name] Print a good ok17f32f12x, optionally to a name.
  ok6ac405209 [name] Print a good ok6ac405209, optionally to a name.
  oka5642a2x1 [name] Print a good oka5642a2x1, optionally to a name.
  ok7b984f4pu [name] Print a good ok7b984f4pu, optionally to a name.
  ok4eb7afmw6 [name] Print a good ok4eb7afmw6, optionally to a name.
  dp4eb7afmw6 [name] Print a good dp4eb7afmw6, optionally to a name.
  okc19ed5q04 [name] Print a good okc19ed5q04, optionally to a name.
  dpc19ed5q04 [name] Print a good dpc19ed5q04, optionally to a name.
  opc19ed5q04 [name] Print a good opc19ed5q04, optionally to a name.`;
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

function farewell(name) {
  return name === undefined ? 'Goodbye!' : `Goodbye, ${name}!`;
}

if ((command === '--help' || command === '-h') && args.length === 1) {
  console.log(helpText);
} else if (args.includes('--version') || (args.length === 1 && command === '-v')) {
  console.log(version);
} else if (command?.startsWith('-')) {
  console.error(helpText);
  process.exitCode = 1;
} else if (!['farewell', 'goodbye', 'session', 'hi', 'hey', 'bye', 'night', 'morning', 'evening', 'afternoon', 'dawn', 'noon', 'ok22b35311y', 'okc315df3kg', 'ok2951b7r09', 'okdf09a5tfy', 'ok276f54y5l', 'ok17f32f12x', 'ok6ac405209', 'oka5642a2x1', 'ok7b984f4pu', 'ok4eb7afmw6', 'dp4eb7afmw6', 'okc19ed5q04', 'dpc19ed5q04', 'opc19ed5q04', 'hello'].includes(command) || args.length > 2) {
  console.error(usage);
  process.exitCode = 2;
} else if (command === 'session') {
  const sessionName = name?.trim() || undefined;
  console.log(greeting(sessionName));
  console.log(farewell(sessionName));
} else if (command === 'hi') {
  console.log(greeting(name?.trim() || undefined));
} else if (command === 'hello') {
  console.log(greeting(name?.trim() || undefined));
} else if (command === 'hey') {
  console.log(`${INFORMAL_WORD}, ${name?.trim() || 'world'}!`);
} else if (command === 'bye') {
  console.log(`${BYE_WORD}, ${name?.trim() || 'world'}!`);
} else if (command === 'night') {
  console.log(`Good night, ${name?.trim() || 'world'}!`);
} else if (command === 'morning') {
  console.log(`Good morning, ${name?.trim() || 'world'}!`);
} else if (command === 'evening') {
  console.log(`Good evening, ${name?.trim() || 'world'}!`);
} else if (command === 'afternoon') {
  console.log(`Good afternoon, ${name?.trim() || 'world'}!`);
} else if (command === 'noon') {
  console.log(`Good noon, ${name?.trim() || 'world'}!`);
} else if (command === 'ok22b35311y') {
  console.log(`Good ok22b35311y, ${name?.trim() || 'world'}!`);
} else if (command === 'okc315df3kg') {
  console.log(`Good okc315df3kg, ${name?.trim() || 'world'}!`);
} else if (command === 'ok2951b7r09') {
  console.log(`Good ok2951b7r09, ${name?.trim() || 'world'}!`);
} else if (command === 'okdf09a5tfy') {
  console.log(`Good okdf09a5tfy, ${name?.trim() || 'world'}!`);
} else if (command === 'ok276f54y5l') {
  console.log(`Good ok276f54y5l, ${name?.trim() || 'world'}!`);
} else if (command === 'ok17f32f12x') {
  console.log(`Good ok17f32f12x, ${name?.trim() || 'world'}!`);
} else if (command === 'ok6ac405209') {
  console.log(`Good ok6ac405209, ${name?.trim() || 'world'}!`);
} else if (command === 'oka5642a2x1') {
  console.log(`Good oka5642a2x1, ${name?.trim() || 'world'}!`);
} else if (command === 'ok7b984f4pu') {
  console.log(`Good ok7b984f4pu, ${name?.trim() || 'world'}!`);
} else if (command === 'ok4eb7afmw6') {
  console.log(`Good ok4eb7afmw6, ${name?.trim() || 'world'}!`);
} else if (command === 'dp4eb7afmw6') {
  console.log(`Good dp4eb7afmw6, ${name?.trim() || 'world'}!`);
} else if (command === 'okc19ed5q04') {
  console.log(`Good okc19ed5q04, ${name?.trim() || 'world'}!`);
} else if (command === 'dpc19ed5q04') {
  console.log(`Good dpc19ed5q04, ${name?.trim() || 'world'}!`);
} else if (command === 'opc19ed5q04') {
  console.log(`Good opc19ed5q04, ${name?.trim() || 'world'}!`);
} else if (command === 'dawn') {
  console.log(`Good dawn, ${name?.trim() || 'world'}!`);
} else {
  console.log(farewell(name));
}
