import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, extname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const NORM_ROOT = REPO_ROOT.toLowerCase()
const MAX_BYTES = 10 * 1024 * 1024
const SKIP_DIRS = new Set(['.git', 'node_modules', 'dist', '.quasar', '.gitnexus'])
const LF_EXTS = new Set(['.sh', '.bash'])
const BINARY_EXTS = new Set([
  '.png', '.jpg', '.jpeg', '.gif', '.ico', '.webp', '.woff', '.woff2', '.ttf',
  '.eot', '.otf', '.pdf', '.zip', '.tar', '.gz', '.exe', '.dll', '.bin',
  '.db', '.sqlite', '.mp4', '.mp3', '.wav', '.bmp', '.xlsx', '.xls', '.docx', '.pptx'
])
const GITNEXUS_RE = /\bgitnexus\s+(analyze|setup)\b/i

const isInsideRepo = (absPath) => {
  const rel = relative(NORM_ROOT, absPath.toLowerCase())
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) return null
  return rel
}

const fixFile = (rawPath, baseDir = REPO_ROOT) => {
  if (typeof rawPath !== 'string' || !rawPath) return
  const absPath = resolve(baseDir, rawPath)
  const relLower = isInsideRepo(absPath)
  if (!relLower) return
  if (relLower.split(/[\\/]/).some((part) => SKIP_DIRS.has(part))) return

  const st = statSync(absPath, { throwIfNoEntry: false })
  if (!st || !st.isFile() || st.size === 0 || st.size > MAX_BYTES) return

  const ext = extname(absPath).toLowerCase()
  if (BINARY_EXTS.has(ext)) return

  const buf = readFileSync(absPath)
  if (buf.includes(0)) return
  if (buf.length >= 2 && ((buf[0] === 0xff && buf[1] === 0xfe) || (buf[0] === 0xfe && buf[1] === 0xff))) return

  if (LF_EXTS.has(ext)) {
    if (!buf.includes(0x0d)) return
    writeFileSync(absPath, buf.toString('utf8').replace(/\r\n|\r/g, '\n'), 'utf8')
    return
  }

  let needsFix = false
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x0a && (i === 0 || buf[i - 1] !== 0x0d)) {
      needsFix = true
      break
    }
    if (buf[i] === 0x0d && (i + 1 >= buf.length || buf[i + 1] !== 0x0a)) {
      needsFix = true
      break
    }
  }
  if (!needsFix) return
  writeFileSync(absPath, buf.toString('utf8').replace(/\r\n|\r|\n/g, '\r\n'), 'utf8')
}

const fixDirMarkdown = (dirPath) => {
  if (!existsSync(dirPath)) return
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = join(dirPath, entry.name)
    if (entry.isDirectory()) {
      fixDirMarkdown(fullPath)
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith('.md')) {
      fixFile(fullPath)
    }
  }
}

const fixGitNexusFiles = () => {
  fixFile('AGENTS.md')
  fixFile('CLAUDE.md')
  fixDirMarkdown(join(REPO_ROOT, '.claude', 'skills', 'gitnexus'))
  fixDirMarkdown(join(REPO_ROOT, '.claude', 'skills', 'generated'))
}

const readStdin = async () => {
  if (process.stdin.isTTY) return ''
  let raw = ''
  for await (const chunk of process.stdin) raw += chunk
  return raw
}

const main = async () => {
  const cliArgs = process.argv.slice(2)
  if (cliArgs.length > 0) {
    for (const arg of cliArgs) {
      if (arg === '--gitnexus') fixGitNexusFiles()
      else fixFile(arg, process.cwd())
    }
    return
  }

  const raw = await readStdin()
  if (!raw.trim()) return

  const payload = JSON.parse(raw)
  if (payload?.toolCall) {
    const cwd = payload.cwd || REPO_ROOT
    const args = payload.toolCall.args || {}
    for (const p of [args.Path, args.TargetFile, args.file_path, args.path]) {
      if (typeof p === 'string' && p) fixFile(p, cwd)
    }
    if (typeof args.CommandLine === 'string' && GITNEXUS_RE.test(args.CommandLine)) {
      fixGitNexusFiles()
    }
    process.stdout.write('{}\n')
    return
  }

  if (payload?.tool_input || payload?.tool_response || payload?.tool_name) {
    const cwd = payload.cwd || REPO_ROOT
    for (const p of [payload.tool_input?.file_path, payload.tool_response?.filePath]) {
      if (typeof p === 'string' && p) fixFile(p, cwd)
    }
    if (typeof payload.tool_input?.command === 'string' && GITNEXUS_RE.test(payload.tool_input.command)) {
      fixGitNexusFiles()
    }
  }
}

try {
  await main()
} catch {}
