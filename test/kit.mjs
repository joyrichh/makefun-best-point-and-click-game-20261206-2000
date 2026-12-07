import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { entry } from './browser.mjs';

const slug = 'best-point-and-click-game-20261206-2000';
const scratch = join(entry, 'test');
const downloaded = join(scratch, 'current-kit', `${slug}-kit`);
const original = resolve(entry, '..', `${slug}-kit`);

function command(kit, args, artifact) {
  const result = spawnSync(process.execPath, ['cli/makefun.mjs', ...args, '--json'], {
    cwd: kit, env: { ...process.env, MAKEFUN_OFFLINE: '1' }, encoding: 'utf8', timeout: 240000, maxBuffer: 32 * 1024 * 1024,
  });
  writeFileSync(join(scratch, `${artifact}.txt`), result.stderr ?? '');
  if (result.error) throw result.error;
  let report;
  try { report = JSON.parse(result.stdout); }
  catch { throw new Error(`Kit returned no JSON: ${result.stderr || result.stdout}`); }
  writeFileSync(join(scratch, `${artifact}.json`), JSON.stringify(report, null, 2) + '\n');
  return { exit: result.status, report };
}

export async function verifyKit() {
  const kit = existsSync(downloaded) ? downloaded : original;
  const initial = command(kit, ['check', '--repo', entry, '--worktree'], 'kit-level');
  if (initial.report.notes.some(note => /this kit copy is level .* is at level/.test(note))) {
    throw new Error('The cached kit is stale; this build-only repair forbids network downloads.');
  }
  const sourcesFile = join(scratch, 'session-sources.json');
  if (!existsSync(sourcesFile)) throw new Error('Missing authentic session discovery: run bundle --dry-run and retain its original session paths.');
  const sources = JSON.parse(readFileSync(sourcesFile, 'utf8'));
  const scheduled = sources.find(source => source.includes('b1d963f5-c66d-407a-a20e-f6731bcf2f39'));
  if (!scheduled) throw new Error('The original scheduled coordinator session is missing.');
  const rows = readFileSync(scheduled, 'utf8').trim().split('\n').map(line => JSON.parse(line));
  const message = rows.find(row => row.item?.role === 'user').item.parts.map(part => part.text ?? '').join('\n');
  const marker = '\n[BODY]\n';
  const start = message.indexOf(marker);
  const end = message.indexOf('\n[GOAL CONTEXT]', start);
  if (start < 0 || end < start) throw new Error('The recorded schedule has no extractable original body.');
  mkdirSync(join(scratch, 'transcripts'), { recursive: true });
  const prompt = join(scratch, 'transcripts', 'scheduled-prompt.txt');
  writeFileSync(prompt, message.slice(start + marker.length, end));
  const bundle = command(kit, [
    'bundle', '--repo', entry, '--out', join(scratch, 'transcripts.tar.gz'),
    '--no-discover', ...sources.flatMap(source => ['--session', source]),
    '--provider', 'xingchi', '--effort', 'default', '--mcp', 'none',
    '--prompt-file', prompt, '--prompt-origin', 'scheduled',
    '--prompt-via', 'Muse scheduler job makefun-autopilot; the prompt is its original recorded BODY, copied verbatim from the earliest coordinator session.',
    '--notes', 'Build only. The provider declaration is the recorded Codex XingChi configuration. All session evidence is collected from harness logs; no usage or timestamps are invented.',
    ...(process.env.MAKEFUN_MUSE_USAGE_FILE ? ['--muse-usage', process.env.MAKEFUN_MUSE_USAGE_FILE] : []),
  ], 'kit-bundle');
  if (bundle.exit !== 0) throw new Error(`Transcript bundle refused: ${JSON.stringify(bundle.report.run?.missing ?? bundle.report)}`);
  const check = command(kit, ['check', '--repo', entry, '--worktree', '--transcripts', join(scratch, 'transcripts.tar.gz')], 'kit-check');
  const counts = {};
  for (const row of check.report.checks) counts[row.status] = (counts[row.status] ?? 0) + 1;
  const version = bundle.report.manifest.tool.version;
  const result = {
    exit: check.exit, ok: check.report.ok, counts, failed: check.report.failed,
    kitVersion: version, cachedCopy: kit === downloaded, offline: true, kit,
    sessions: bundle.report.manifest.sessions.length,
    notes: check.report.notes, checks: check.report.checks,
  };
  writeFileSync(join(scratch, 'kit-results.json'), JSON.stringify(result, null, 2) + '\n');
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await verifyKit();
  console.log(`KIT ${result.ok ? 'PASS' : 'BLOCKED'}: ${JSON.stringify(result.counts)}; failures: ${result.failed.join(', ') || 'none'}; ${result.kitVersion}.`);
  for (const row of result.checks.filter(row => row.status === 'fail')) console.log(`${row.check}: ${row.reason}`);
  process.exitCode = result.exit;
}
