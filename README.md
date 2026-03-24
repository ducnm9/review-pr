# AI PR Reviewer

CLI tool tu dong review code pull request bang AI (Claude). Chi can chay mot lenh, tool se fetch diff, phan tich, va tao bao cao review chi tiet.

## Yeu cau he thong

- **Node.js** >= 20
- **GitHub CLI** (`gh`) da dang nhap
- **Anthropic API Key**

## Cai dat

```bash
# Clone project
git clone <repo-url>
cd review-code

# Cai dependencies
npm install

# Them API key
export ANTHROPIC_API_KEY="sk-ant-..."

# (Tuy chon) Custom API host
export ANTHROPIC_BASE_URL="https://your-custom-host.com"

# (Tuy chon) Link CLI global
npm link
```

## Su dung

### Lenh co ban

```bash
# Review PR theo so
node bin/review-pr.js 123

# Hoac neu da npm link
review-pr 123
```

### Cac tuy chon

| Flag | Mo ta |
|---|---|
| `--deep` | Review sau hon - kiem tra edge case, race condition, security |
| `--comment` | Tu dong post ket qua review len PR comment |

```bash
# Review sau
review-pr 123 --deep

# Review va post comment len GitHub
review-pr 123 --comment

# Ket hop
review-pr 123 --deep --comment
```

### Ket qua

Tool tao file `review.md` tai thu muc hien tai voi format:

```markdown
# AI Code Review

## High
- **[src/auth.js]** Plain text password comparison
  > Fix: Use bcrypt.compare() instead

## Medium
- **[src/api.js]** Missing rate limiting on endpoint
  > Fix: Add express-rate-limit middleware

## Low
- **[src/utils.js]** Unused import
  > Fix: Remove unused import
```

## Cau hinh

Tao file `review.config.json` tai root project:

```json
{
  "ignore": ["*.lock", "*.map", "*.min.js", "*.min.css"],
  "priority": ["src", "lib", "api", "service"],
  "mode": "normal",
  "maxChunkLines": 300,
  "concurrency": 3
}
```

| Truong | Mo ta | Mac dinh |
|---|---|---|
| `ignore` | Glob patterns cac file bo qua khi review | `[]` |
| `priority` | Keywords de uu tien file review truoc | `[]` |
| `mode` | `"normal"` hoac `"deep"` | `"normal"` |
| `maxChunkLines` | So dong toi da moi chunk gui cho AI | `300` |
| `concurrency` | So chunk xu ly song song | `3` |

## Project context tu dong

Tool tu dong doc cac file sau (theo thu tu uu tien) de cung cap ngU canh cho AI:

1. `agent.md`
2. `.ai/agent.md`
3. `CONTRIBUTING.md`
4. `README.md`

Chi nhung dong chua cac tu khoa quy uoc (`must`, `should`, `always`, `never`, `convention`, `rule`...) duoc gui cho AI, khong dump toan bo file.

## Cau truc project

```
ai-pr-reviewer/
  bin/review-pr.js        # CLI entry point
  src/
    config.js             # Load cau hinh
    fetchDiff.js          # Lay diff tu GitHub
    parseDiff.js          # Parse unified diff
    chunk.js              # Chia nho diff
    contextLoader.js      # Doc project context
    review.js             # Goi Claude API
    aggregator.js         # Gop va loai trung ket qua
    formatter.js          # Tao review.md
    utils.js              # Tien ich (minimatch)
  test/                   # 34 unit + integration tests
  review.config.json      # Cau hinh mac dinh
```

## Chay tests

```bash
npm test
```

## Pipeline hoat dong

```
gh pr diff → parseDiff → chunkFiles → loadContext
                                          ↓
                              reviewAll (Claude API)
                                          ↓
                              aggregate → formatReview → review.md
                                                            ↓
                                              (--comment) → gh pr comment
```

## Bien moi truong

| Bien | Mo ta | Bat buoc |
|---|---|---|
| `ANTHROPIC_API_KEY` | API key cua Anthropic | Co |
| `ANTHROPIC_BASE_URL` | Custom API endpoint (proxy, self-hosted, ...) | Khong |

```bash
# Vi du: dung voi custom host
export ANTHROPIC_API_KEY="your-key"
export ANTHROPIC_BASE_URL="https://your-proxy.example.com"
review-pr 123
```

## Xu ly loi thuong gap

| Loi | Nguyen nhan | Cach xu ly |
|---|---|---|
| `gh: command not found` | Chua cai GitHub CLI | `brew install gh` roi `gh auth login` |
| `Empty diff for PR` | PR khong co thay doi hoac so PR sai | Kiem tra lai so PR |
| `ANTHROPIC_API_KEY` error | Chua set API key | `export ANTHROPIC_API_KEY="sk-ant-..."` |
| `rate limit` | Qua nhieu request | Giam `concurrency` trong config |

## License

MIT
