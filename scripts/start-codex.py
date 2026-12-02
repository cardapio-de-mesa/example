import json
import subprocess
import sys
import tomllib
from pathlib import Path


def main() -> int:
    project = Path(__file__).resolve().parents[1]
    with (project / ".codex" / "config.toml").open("rb") as file:
        skills = tomllib.load(file)["skills"]

    # Codex 0.167.1 reads per-skill exclusions from session flags.
    rules = []
    for rule in skills["config"]:
        path = json.dumps(rule["path"], ensure_ascii=False)
        enabled = str(rule["enabled"]).lower()
        rules.append(f"{{path={path},enabled={enabled}}}")

    command = ["codex.exe", "-c", f"skills.config=[{','.join(rules)}]", *sys.argv[1:]]
    return subprocess.call(command, cwd=project)


if __name__ == "__main__":
    raise SystemExit(main())
