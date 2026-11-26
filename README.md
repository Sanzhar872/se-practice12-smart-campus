# Practice #12: Code-based vs Low-code: Smart Campus Room Availability Checker

The same small feature built two ways and compared with evidence:

- a code-based app (HTML, CSS and JavaScript, no dependencies)
- a low-code app (Appsmith Community Edition, self-hosted)

**Live demo (code-based):** https://sanzhar872.github.io/se-practice12-smart-campus/code-based/. To run T1–T8 in the browser, open it with `?contract=1`.
The low-code (Appsmith) version runs only locally. See [Run the low-code version](#run-the-low-code-version).

**Final report:** [`Practice12_Final_Report.docx`](Practice12_Final_Report.docx). It covers:

- the requirements sheet
- the 8-case test table
- screenshots of both implementations
- the effort comparison
- the security checklist
- the comparison matrix and recommendation
- the AI-use reflection

Per-task reports (`Practice12_Task0X_*.docx`) are kept alongside it.

## Repository layout

| Path | What it is |
|---|---|
| `smart-campus-checker/` | Baseline v1.0.0 (Task #01), with baseline screenshots, test output and file hashes |
| `contract/contract.json` | Shared contract: user story, inputs/outputs, fictional bookings, test cases T1–T8 |
| `code-based/` | Code-based solution v1.1.0: `src/` (data, validation, availability, UI), `tests/`, `evidence/` |
| `low-code/docker-compose.yml` | Local Appsmith CE (pinned by digest, bound to 127.0.0.1, sign-up disabled) |
| `low-code/appsmith/` | Appsmith app export (JSON, importable) and a copy of the only script (`Checker` JSObject) |
| `low-code/evidence/` | Screenshots: editor, T1–T7, mobile view, security checks |

## Run the code-based version

```bash
cd code-based
npm test                      # 19 tests, including T1–T8 from contract/contract.json
cd ..
python -m http.server 5179    # then open http://localhost:5179/code-based/
```

The page fetches `../contract/contract.json` for its "Run contract tests" panel, so serve it from the repository root.
To run T1–T8 in the browser right away, add `?contract=1` to the URL.

## Run the low-code version

```bash
cd low-code
docker compose up -d          # Appsmith CE on http://localhost:8080
```

On first start:

1. Create a local admin account.
2. Import `low-code/appsmith/smart-campus-checker.appsmith.json`.

The compose file mounts Appsmith data from a folder outside the repository. To use a different path, set `APPSMITH_STACKS_DIR`.

## Results

| Criterion | Code-based | Low-code |
|---|---|---|
| Functional tests T1–T8 | 8 / 8 | 8 / 8 |
| Build and repair time | ≈ 6 min | ≈ 24 min, plus ≈ 32 min setup |
| Automated tests | 19 / 19 | none (manual runs) |
| Open defects | 0 | 3 minor (D1–D3) |

All bookings and data are fictional. There is no login, payment or production database.
