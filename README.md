# conveyor-sandbox
Throwaway repository for testing Conveyor changes on the staging instance

## greet options

| Option | Description | Example |
| --- | --- | --- |
| `--help`, `-h` | Print usage and exit 0. Unknown options print it to stderr and exit 1. | `greet --help` prints `Usage: greet [--help \| -h \| --version \| -v \| farewell [name] \| goodbye [name] \| session [name] \| hi [name] \| hey [name] \| bye [name] \| night [name] \| morning [name] \| evening [name] \| afternoon [name] \| dawn [name] \| noon [name] \| ok22b35311y [name] \| okc315df3kg [name] \| ok2951b7r09 [name] \| okdf09a5tfy [name] \| ok276f54y5l [name] \| ok17f32f12x [name] \| ok6ac405209 [name] \| oka5642a2x1 [name] \| ok7b984f4pu [name] \| ok4eb7afmw6 [name] \| dp4eb7afmw6 [name] \| okc19ed5q04 [name] \| dpc19ed5q04 [name] \| opc19ed5q04 [name]]` followed by one line per option |
| `--version`, `-v` | Print the package version. | `greet --version` prints `1.0.0`; `greet -v` prints `1.0.0` |
| `farewell [name]` | Print a goodbye, optionally to a name. | `greet farewell Sara` prints `Goodbye, Sara!` |
| `goodbye [name]` | Alias of `farewell`. | `greet goodbye Sara` prints `Goodbye, Sara!` |
| `session [name]` | Print a greeting followed by a goodbye. | `greet session Sara` prints `Hello, Sara!` then `Goodbye, Sara!` |
| `hi [name]` | Print a greeting, optionally to a name. | `greet hi Ada` prints `Hello, Ada!` |
| `hey [name]` | Print an informal greeting, optionally to a name. | `greet hey Ada` prints `Howdy, Ada!` |
| `bye [name]` | Print a short goodbye, optionally to a name. | `greet bye Ada` prints `Ciao, Ada!` |
| `night [name]` | Print a good night, optionally to a name. | `greet night Ada` prints `Good night, Ada!` |
| `morning [name]` | Print a good morning, optionally to a name. | `greet morning Ada` prints `Good morning, Ada!` |
| `evening [name]` | Print a good evening, optionally to a name. | `greet evening Ada` prints `Good evening, Ada!` |
| `afternoon [name]` | Print a good afternoon, optionally to a name. | `greet afternoon Ada` prints `Good afternoon, Ada!` |
| `dawn [name]` | Print a good dawn, optionally to a name. | `greet dawn Ada` prints `Good dawn, Ada!` |
| `noon [name]` | Print a good noon, optionally to a name. | `greet noon Ada` prints `Good noon, Ada!` |
| `ok22b35311y [name]` | Print a good ok22b35311y, optionally to a name. | `greet ok22b35311y Ada` prints `Good ok22b35311y, Ada!` |
| `okc315df3kg [name]` | Print a good okc315df3kg, optionally to a name. | `greet okc315df3kg Ada` prints `Good okc315df3kg, Ada!` |
| `ok2951b7r09 [name]` | Print a good ok2951b7r09, optionally to a name. | `greet ok2951b7r09 Ada` prints `Good ok2951b7r09, Ada!` |
| `okdf09a5tfy [name]` | Print a good okdf09a5tfy, optionally to a name. | `greet okdf09a5tfy Ada` prints `Good okdf09a5tfy, Ada!` |
| `ok276f54y5l [name]` | Print a good ok276f54y5l, optionally to a name. | `greet ok276f54y5l Ada` prints `Good ok276f54y5l, Ada!` |
| `ok17f32f12x [name]` | Print a good ok17f32f12x, optionally to a name. | `greet ok17f32f12x Ada` prints `Good ok17f32f12x, Ada!` |
| `ok6ac405209 [name]` | Print a good ok6ac405209, optionally to a name. | `greet ok6ac405209 Ada` prints `Good ok6ac405209, Ada!` |
| `oka5642a2x1 [name]` | Print a good oka5642a2x1, optionally to a name. | `greet oka5642a2x1 Ada` prints `Good oka5642a2x1, Ada!` |
| `ok7b984f4pu [name]` | Print a good ok7b984f4pu, optionally to a name. | `greet ok7b984f4pu Ada` prints `Good ok7b984f4pu, Ada!` |
| `ok4eb7afmw6 [name]` | Print a good ok4eb7afmw6, optionally to a name. | `greet ok4eb7afmw6 Ada` prints `Good ok4eb7afmw6, Ada!` |
| `dp4eb7afmw6 [name]` | Print a good dp4eb7afmw6, optionally to a name. | `greet dp4eb7afmw6 Ada` prints `Good dp4eb7afmw6, Ada!` |
| `okc19ed5q04 [name]` | Print a good okc19ed5q04, optionally to a name. | `greet okc19ed5q04 Ada` prints `Good okc19ed5q04, Ada!` |
| `dpc19ed5q04 [name]` | Print a good dpc19ed5q04, optionally to a name. | `greet dpc19ed5q04 Ada` prints `Good dpc19ed5q04, Ada!` |
| `opc19ed5q04 [name]` | Print a good opc19ed5q04, optionally to a name. | `greet opc19ed5q04 Ada` prints `Good opc19ed5q04, Ada!` |
| `hello [name]` | Print a greeting, optionally to a name. | `greet hello Ada` prints `Hello, Ada!` |

## Standalone greeting

Run `node bin/hello.mjs [name]` to print a greeting. The `--repeat <n>` option
prints it `n` times. The default is `1`; `n` must be a whole decimal number from
`1` through `10`. For example, `node bin/hello.mjs --repeat 3 Ada` prints the
greeting three times. The `--shout` option prints the entire selected greeting
in upper case, not just the supplied name. For example,
`node bin/hello.mjs --shout Ada` prints `HELLO, ADA!`. Without `--shout` the
output is unchanged. The `--whisper` option prints the entire selected greeting
in lower case and replaces the final `!` with `...`. For example,
`node bin/hello.mjs --whisper Ada` prints `hello, ada...`. It cannot be combined
with `--shout`. Running `node bin/hello.mjs --version` prints the package version
(currently `1.0.0`) and exits 0. It must be used alone: combined with a name or
any other option it prints the usage text to stderr and exits with status 1.

## Running tests

Use Node.js 22, then run `npm test`.

## Checks

To verify the temporary directory is working, run:

```
sh scripts/tmp-check.sh
```
