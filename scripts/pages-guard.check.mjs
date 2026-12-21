import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'

const workflow = readFileSync('.github/workflows/deploy-pages.yml', 'utf8')
// Exercise the actual Bash blocks used on the runner, without running Actions.
function block(id) {
  const step = workflow.split('        id: ' + id + '\n')[1].split('\n      - ')[0]
  const script = step.split('        run: |\n')[1].trimEnd()
  assert.ok(script.length)
  return script
}

const sha = data => createHash('sha256').update(data).digest('hex')
const digest = sha(sha('fixture') + '  ./a b.txt\n')
const root = 'https://galerows.com.br/'
const pages = 'https://xavierrlx.github.io/Galerows/'
const publish = { PUBLISH_URL: root, EXPECTED_SHA: digest }

for (const [name, inputs, result] of [
  ['validate root', {}, 'validate'],
  ['validate pages', { TARGET: 'pages' }, 'validate'],
  ['push main', { GITHUB_EVENT_NAME: 'push', TARGET: 'pages' }, 'validate'],
  ['approve root', publish, 'publish'],
  ['approve pages', { ...publish, TARGET: 'pages', PUBLISH_URL: pages }, 'publish'],
  ['wrong digest', { ...publish, EXPECTED_SHA: '0'.repeat(64) }, 'mismatch'],
  ['missing digest', { PUBLISH_URL: root }, 'reject'],
  ['missing URL', { EXPECTED_SHA: digest }, 'reject'],
  ['invalid format', { ...publish, EXPECTED_SHA: digest + ' ' }, 'reject'],
  ['wrong base', { ...publish, TARGET: 'pages' }, 'reject'],
  ['unknown base', { ...publish, TARGET: 'other' }, 'reject'],
  ['wrong event', { ...publish, GITHUB_EVENT_NAME: 'push' }, 'reject'],
  ['wrong ref', { ...publish, GITHUB_REF: 'refs/heads/feature' }, 'reject'],
]) {
  test(name, t => {
    mkdirSync('w8.local', { recursive: true })
    const cwd = mkdtempSync(resolve('w8.local/guard-'))
    t.after(() => rmSync(cwd, { recursive: true }))
    mkdirSync(cwd + '/dist')
    writeFileSync(cwd + '/dist/a b.txt', 'fixture')
    const env = {
      PATH: process.env.PATH, GITHUB_REF: 'refs/heads/main', GITHUB_EVENT_NAME: 'workflow_dispatch',
      TARGET: 'root', PUBLISH_URL: '', EXPECTED_SHA: '', ...inputs,
    }
    function run(id, extra = {}) {
      const output = cwd + '/' + id
      writeFileSync(output, '')
      const child = spawnSync('bash', ['-e', '-c', block(id)], {
        cwd, encoding: 'utf8', env: { ...env, ...extra, GITHUB_OUTPUT: output },
      })
      assert.equal(child.status, (id === 'destination' ? result === 'reject' : result === 'mismatch') ? 1 : 0, child.stderr)
      return { out: readFileSync(output, 'utf8'), log: child.stdout }
    }
    const { out } = run('destination')
    if (result === 'reject') return assert.doesNotMatch(out, /publish=true/)
    const base = env.TARGET === 'root' ? '/' : '/Galerows/'
    assert.equal(out, 'base=' + base + '\n' + (result === 'validate' ? '' : 'publish=true\n'))
    const verified = run('integrity', { SITE_BASE: base, PUBLISH: out.includes('publish=true') ? 'true' : '' })
    assert.equal(verified.log.trim().split('\n').at(-1), digest)
    assert.equal(verified.out, result === 'publish' ? 'publish=true\n' : '')
  })
}

test('both upload and deploy require successful integrity step', () => {
  assert.ok(workflow.includes("if: steps.integrity.outputs.publish == 'true'\n        uses: actions/upload-pages-artifact@"))
  assert.ok(workflow.includes('publish: ${{ steps.integrity.outputs.publish }}'))
  assert.ok(workflow.includes("if: github.event_name == 'workflow_dispatch' && github.ref == 'refs/heads/main' && needs.build.outputs.publish == 'true'"))
})
