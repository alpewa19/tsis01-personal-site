"""Builds report/01_Report.pdf and report/03_AI_Evidence.pdf from docs/, evidence/ and report/*.md.
Test tables are generated from the JSON logs, so the report cannot drift from the evidence.
Run: uv run --no-project --with markdown==3.9 python tools/build_docs.py"""
import json, os, re, subprocess
from pathlib import Path
import markdown

ROOT = Path(__file__).resolve().parent.parent
DOCS, REPORT, LOGS = ROOT / "docs", ROOT / "report", ROOT / "evidence" / "logs"
cfg = json.loads((REPORT / "config.json").read_text())


def shift(md, by=1):
    """Demote headings so included documents nest under the report's sections."""
    return re.sub(r"^(#{1,5}) ", lambda m: "#" * (len(m.group(1)) + by) + " ", md, flags=re.M)


def doc(name, by=1):
    text = (DOCS / name).read_text(encoding="utf-8")
    text = re.sub(r"\A# [^\n]*\n+", "", text)  # the report section heading replaces the document title
    return shift(text, by)


def results(name):
    p = LOGS / name
    if not p.exists():
        return None, "not run yet"
    data = json.loads(p.read_text())
    rows = ["| Test | Name | Result | Detail |", "|---|---|---|---|"]
    for r in data["results"]:
        detail = (r["detail"] or "").replace("|", "\\|")[:300]
        rows.append(f"| {r['id']} | {r['name']} | {'Pass' if r['pass'] else '**FAIL**'} | {detail} |")
    passed = sum(r["pass"] for r in data["results"])
    return "\n".join(rows) + f"\n\nRun at {data['ranAt'][:16].replace('T', ' ')} UTC against {data['base']}.", f"{passed}/{len(data['results'])}"


def exchange(text):
    """Nest headings inside a response under the response heading, so the evidence keeps one outline."""
    m = re.search(r"^## Response[^\n]*\n", text, flags=re.M)
    if not m:
        return text
    head, body = text[:m.end()], text[m.end():]
    ev = re.search(r"^## My evaluation", body, flags=re.M)
    resp, tail = (body[:ev.start()], body[ev.start():]) if ev else (body, "")
    return head + shift(resp, 2) + tail


local_table, local_sum = results("browser-local.json")
live_table, live_sum = results("browser-live.json")
exchanges = sorted(p for p in (DOCS / "ai-log").glob("*.md"))

head = (REPORT / "header.md").read_text(encoding="utf-8")
# STUDENT_ID=... builds the e-mailed copy into submission/; the public repository copy has no ID.
SID = os.environ.get("STUDENT_ID", "").strip()
if SID:
    head = head.replace("- **Student:** Ruslan Alpenov\n", f"- **Student:** Ruslan Alpenov · **ID:** {SID}\n", 1)
OUT = ROOT / "submission" if SID else REPORT
for k, v in {"SITE_URL": cfg["site_url"], "REPO_URL": cfg["repo_url"], "COMMIT": cfg["commit"], "TAG": cfg["tag"],
             "STATIC": cfg["static"], "LOCAL": local_sum, "LIVE": live_sum + cfg.get("live_note", ""), "MANUAL": cfg["manual"],
             "EXCHANGES": str(cfg["exchanges"])}.items():
    head = head.replace("{{" + k + "}}", v)

shots = lambda folder, names: "\n\n".join(
    f"![{n}](../evidence/screenshots/{folder}/{n}.png)" for n in names if (ROOT / "evidence/screenshots" / folder / f"{n}.png").exists())

parts = [
    head,
    "## 1. Requirements and Agile plan\n\n" + doc("01-requirements.md", 2),
    "## 2. Content, privacy and ethics\n\n" + doc("02-content-inventory.md", 2),
    "## 3. Design and UML\n\n" + doc("03-design.md", 2)
    + "\n\n### UML (rendered from the PlantUML sources in `docs/uml/`)\n\n![sequence](../docs/uml/sequence-language-switch.png)\n\n![components](../docs/uml/components.png)",
    (REPORT / "sections.md").read_text(encoding="utf-8"),
    "## 6. Testing, security and quality\n\n" + doc("06-traceability.md", 2)
    + "\n\n### Browser tests on the local build\n\n" + (local_table or "Not run.")
    + "\n\n### Browser tests on the live site\n\n" + (live_table or "Not run yet.")
    + "\n\n### Manual test with another person\n\n" + doc("09-manual-test.md", 2),
    "## 7. AI workflow and agentic review\n\n" + (REPORT / "ai-workflow.md").read_text(encoding="utf-8") + "\n\n" + doc("07-review.md", 2),
    "## 8. Deployment and launch\n\n" + doc("08-deployment.md", 2)
    + "\n\n### Screenshots\n\n" + shots("live", ["kk-index-1280", "en-index-375", "ru-projects-375", "kk-contact", "404"])
    + "\n\n" + shots("local", ["en-index-1280", "kk-projects-dark", "en-index-375", "ru-menu-open-375", "en-lang-focus"]),
    "## 9. Checkpoints with the teacher\n\n" + (REPORT / "checkpoints.md").read_text(encoding="utf-8"),
    "## 10. Reflection\n\n" + (REPORT / "reflection.md").read_text(encoding="utf-8"),
]
report_md = "\n\n".join(parts)

evidence_md = "# TSIS #01: AI evidence\n\n- **Student:** Ruslan Alpenov" + (f" · **ID:** {SID}" if SID else "") + "\n- **Tool and model:** Claude Code (Anthropic), Claude Opus 5.5 (main session and sub-agents)\n\n" \
    "Each exchange shows the exact prompt and the complete, unedited response, then my evaluation. Prompts that were saved as separate files are shown before their responses.\n\n" \
    + "\n\n".join(shift(exchange(p.read_text(encoding="utf-8")), 1) for p in exchanges)

CSS = """@page { size: A4; margin: 16mm 15mm; }
body { font: 10.5pt/1.45 -apple-system, "Helvetica Neue", Arial, sans-serif; color: #1d1d1f; }
h1 { font-size: 20pt; margin: 0 0 8pt; } h2 { font-size: 15pt; margin-top: 18pt; border-bottom: 2px solid #0c5a53; padding-bottom: 3pt; page-break-after: avoid; }
h3 { font-size: 12.5pt; margin-top: 14pt; page-break-after: avoid; } h4, h5 { font-size: 11pt; page-break-after: avoid; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0; font-size: 8.8pt; page-break-inside: auto; }
th, td { border: 1px solid #c9c9c9; padding: 3pt 5pt; vertical-align: top; text-align: left; } th { background: #eef4f3; }
tr { page-break-inside: avoid; } code { font: 8.8pt Menlo, monospace; background: #f3f3f3; padding: 0 2pt; }
pre { background: #f6f6f6; padding: 6pt; font-size: 8pt; white-space: pre-wrap; word-break: break-word; }
img { max-width: 100%; max-height: 120mm; display: block; margin: 6pt auto; border: 1px solid #ddd; }
blockquote { border-left: 3px solid #0c5a53; margin: 6pt 0; padding: 2pt 8pt; color: #333; }"""


def to_pdf(md_text, stem):
    html_body = markdown.markdown(md_text, extensions=["tables", "fenced_code", "sane_lists", "attr_list"])
    html_path = REPORT / f"{stem}.html"
    html_path.write_text(f"<!doctype html><meta charset='utf-8'><title>{stem}</title><style>{CSS}</style>{html_body}", encoding="utf-8")
    (REPORT / f"{stem}.md").write_text(md_text, encoding="utf-8")
    OUT.mkdir(exist_ok=True)
    subprocess.run(["node", str(ROOT / "tools/print-pdf.mjs"), str(html_path), str(OUT / f"{stem}.pdf")], check=True)


to_pdf(report_md, "01_Report")
to_pdf(evidence_md, "03_AI_Evidence")
