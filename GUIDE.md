# Huong dan su dung AI PR Reviewer

## Muc luc

1. [Chuan bi truoc khi dung](#1-chuan-bi-truoc-khi-dung)
2. [Cach 1: Chay truc tiep (khong can cai dat)](#2-cach-1-chay-truc-tiep)
3. [Cach 2: Cai global dung nhu command](#3-cach-2-cai-global)
4. [Cach 3: Them vao du an khac nhu dev tool](#4-cach-3-them-vao-du-an-khac)
5. [Cac flag va tuy chon](#5-cac-flag-va-tuy-chon)
6. [Cau hinh nang cao](#6-cau-hinh-nang-cao)
7. [Vi du thuc te](#7-vi-du-thuc-te)
8. [FAQ](#8-faq)

---

## 1. Chuan bi truoc khi dung

### a. Cai GitHub CLI

```bash
# macOS
brew install gh

# Ubuntu/Debian
sudo apt install gh

# Windows
winget install GitHub.cli
```

Dang nhap GitHub:

```bash
gh auth login
```

Kiem tra da OK chua:

```bash
gh pr list
```

### b. Cai Node.js >= 20

```bash
node -v
# Neu chua co hoac < 20, cai tai: https://nodejs.org
```

### c. Lay API key

- Truy cap https://console.anthropic.com
- Tao API key
- Luu lai key (bat dau bang `sk-ant-...`)

### d. Set API key

**macOS / Linux:**

```bash
# Tam thoi (mat khi dong terminal)
export ANTHROPIC_API_KEY="sk-ant-xxx..."

# Vinh vien (them vao shell profile)
echo 'export ANTHROPIC_API_KEY="sk-ant-xxx..."' >> ~/.zshrc
source ~/.zshrc
```

**Windows (PowerShell):**

```powershell
$env:ANTHROPIC_API_KEY = "sk-ant-xxx..."
```

**(Tuy chon) Neu dung custom API host:**

```bash
export ANTHROPIC_BASE_URL="https://your-custom-host.com"
```

---

## 2. Cach 1: Chay truc tiep

Day la cach don gian nhat, khong can cai gi them.

```bash
# Buoc 1: Vao thu muc project
cd /duong-dan-toi/review-code

# Buoc 2: Cai dependencies (chi lan dau)
npm install

# Buoc 3: Chay review
node bin/review-pr.js <SO_PR>
```

**Vi du:**

```bash
cd ~/Sites/claudecode/review-code
node bin/review-pr.js 42
```

**Uu diem:** Khong anh huong he thong, don gian.
**Nhuoc diem:** Phai `cd` vao thu muc project moi lan chay.

---

## 3. Cach 2: Cai global

Cai 1 lan, chay o bat ky dau.

```bash
# Buoc 1: Vao thu muc project
cd /duong-dan-toi/review-code

# Buoc 2: Cai dependencies
npm install

# Buoc 3: Link global
npm link
```

Sau do o **bat ky thu muc nao**:

```bash
review-pr 42
review-pr 42 --deep
review-pr 42 --comment
```

**Go cai dat:**

```bash
npm unlink -g ai-pr-reviewer
```

**Uu diem:** Tien loi, chay o moi noi.
**Nhuoc diem:** Can quyen ghi vao thu muc global cua npm.

> Neu gap loi permission khi `npm link`, chay:
> ```bash
> sudo npm link
> ```

---

## 4. Cach 3: Them vao du an khac

Neu ban muon dung tool nay trong 1 du an cu the:

```bash
# Trong thu muc du an cua ban
cd ~/my-project

# Cai tu duong dan local
npm install --save-dev /duong-dan-toi/review-code
```

Them script vao `package.json` cua du an:

```json
{
  "scripts": {
    "review": "review-pr"
  }
}
```

Chay:

```bash
npm run review -- 42
npm run review -- 42 --deep
```

**Uu diem:** Moi nguoi trong team deu dung duoc, co version control.
**Nhuoc diem:** Can cai cho tung du an.

---

## 5. Cac flag va tuy chon

```bash
review-pr <SO_PR> [tuy-chon]
```

| Tuy chon | Mo ta |
|---|---|
| (khong co flag) | Review binh thuong |
| `--deep` | Review sau - kiem tra ky edge case, race condition, security |
| `--comment` | Post ket qua review len PR comment tren GitHub |
| `--deep --comment` | Ket hop ca hai |

**Vi du:**

```bash
# Review binh thuong
review-pr 123

# Review sau
review-pr 123 --deep

# Review va post comment
review-pr 123 --comment

# Review sau + post comment
review-pr 123 --deep --comment
```

---

## 6. Cau hinh nang cao

Tao file `review.config.json` tai thu muc ban chay lenh:

```json
{
  "ignore": ["*.lock", "*.map", "*.min.js"],
  "priority": ["src", "api", "service"],
  "mode": "normal",
  "maxChunkLines": 300,
  "concurrency": 3
}
```

| Truong | Y nghia | Mac dinh |
|---|---|---|
| `ignore` | Bo qua cac file match pattern nay | `[]` |
| `priority` | Uu tien review file chua keyword nay | `[]` |
| `mode` | `"normal"` hoac `"deep"` | `"normal"` |
| `maxChunkLines` | So dong toi da moi chunk gui AI | `300` |
| `concurrency` | So request AI chay song song | `3` |

---

## 7. Vi du thuc te

### Review 1 PR don gian

```bash
$ review-pr 42

Fetching diff for PR #42...
Parsing diff...
Found 3 changed file(s)
Chunking files...
Created 3 chunk(s) for review
Loading project context...
Reviewing with Claude (mode: normal)...
Aggregating results...
Generating review.md...

Review complete! Found 2 issue(s).
```

Ket qua luu tai `review.md`:

```markdown
# AI Code Review

## High
- **[src/auth.js]** Plain text password comparison
  > Fix: Use bcrypt.compare() instead

## Low
- **[src/utils.js]** Unused import
  > Fix: Remove unused import
```

### Review va gui comment len GitHub

```bash
$ review-pr 42 --deep --comment

Fetching diff for PR #42...
...
Review complete! Found 5 issue(s).
Posting comment to PR...
Comment posted!
```

Comment se xuat hien tren PR #42 tren GitHub.

---

## 8. FAQ

**Q: Can phai checkout branch cua PR khong?**
A: Khong. Tool dung `gh pr diff` de lay diff truc tiep, khong can checkout.

**Q: Chay o thu muc nao?**
A: Chay o bat ky thu muc nao co repo GitHub (da `gh auth login`). Neu dung cach 1 thi phai `cd` vao thu muc tool truoc.

**Q: Co can Internet khong?**
A: Co. Tool can goi GitHub API (lay diff) va Anthropic API (review code).

**Q: Review mat bao lau?**
A: Tuy vao kich thuoc PR. PR nho (~5 file) thuong mat 10-30 giay.

**Q: Tai sao khong thay issue nao?**
A: Code co the da tot! Hoac diff qua nho. Thu `--deep` de review ky hon.

**Q: Dung custom AI host duoc khong?**
A: Duoc. Set bien moi truong:
```bash
export ANTHROPIC_BASE_URL="https://your-host.com"
```

**Q: Muon bo tool di thi sao?**
A: Neu da `npm link`:
```bash
npm unlink -g ai-pr-reviewer
```
Neu chi dung truc tiep thi xoa thu muc project la xong.
