import assert from 'node:assert/strict'
import { checkLimit, ensureQuota, noteQuota, GitHubError } from '../src/lib/guard'

// 1. per-visitor limit (page bucket = 20 / window), other visitors unaffected
for (let i = 0; i < 20; i++) checkLimit('1.1.1.1', 'page')
assert.throws(() => checkLimit('1.1.1.1', 'page'), (e) => e instanceof GitHubError && e.status === 429)
checkLimit('2.2.2.2', 'page')
checkLimit('1.1.1.1', 'image') // separate bucket
for (let i = 0; i < 4; i++) checkLimit('3.3.3.3', 'grid')
assert.throws(() => checkLimit('3.3.3.3', 'grid'))
checkLimit(undefined, 'page') // unknown client is never blocked

// 2. quota budget from GitHub headers
ensureQuota(150) // nothing known yet → allowed
const soon = String(Math.floor(Date.now() / 1000) + 1800)
noteQuota(new Headers({ 'x-ratelimit-remaining': '4000', 'x-ratelimit-reset': soon }))
ensureQuota(150)
noteQuota(new Headers({ 'x-ratelimit-remaining': '90', 'x-ratelimit-reset': soon }))
assert.throws(() => ensureQuota(150), /quota/)
ensureQuota(50) // still fine for cheaper reserve
noteQuota(new Headers({ 'x-ratelimit-remaining': '0', 'x-ratelimit-reset': String(Math.floor(Date.now() / 1000) - 5) }))
ensureQuota(150) // window already reset → allowed again
console.log('guard: all assertions passed')
