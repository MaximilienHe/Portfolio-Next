"""Deploy an already-published portfolio revision; password stays in memory.

Requires Python + paramiko and an authenticated GitHub CLI. Run in a local
console: python scripts/deploy-portfolio.py --revision <40-character SHA>
"""
import argparse
import base64
import getpass
import json
import re
import shlex
import subprocess
import time
from pathlib import Path

import paramiko


def wait_for_image(revision):
    deadline = time.monotonic() + 2700
    next_update = 0
    while time.monotonic() < deadline:
        runs = json.loads(subprocess.check_output([
            "gh", "run", "list", "--repo", "MaximilienHe/Portfolio-Next",
            "--workflow", "docker.yml", "--branch", "main", "--event", "push",
            "--commit", revision, "--limit", "1", "--json", "status,conclusion,url",
        ], text=True))
        if runs and runs[0]["status"] == "completed":
            if runs[0]["conclusion"] != "success":
                raise RuntimeError(f"Docker workflow failed: {runs[0]['url']}")
            print(f"Image ready: {runs[0]['url']}", flush=True)
            return
        if time.monotonic() >= next_update:
            state = runs[0]["status"] if runs else "waiting for workflow"
            url = runs[0]["url"] if runs else ""
            print(f"Docker workflow: {state} {url}", flush=True)
            next_update = time.monotonic() + 60
        time.sleep(10)
    raise RuntimeError("Timed out waiting for the Docker workflow")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--revision", required=True)
    parser.add_argument("--host", default="Maximilien@192.168.1.52")
    args = parser.parse_args()
    if not re.fullmatch(r"[0-9a-f]{40}", args.revision):
        parser.error("A full Git commit SHA is required")
    if not re.fullmatch(r"[\w.-]+@[\w.-]+", args.host):
        parser.error("Expected user@hostname")
    print(f"Waiting for portfolio image {args.revision}...", flush=True)
    wait_for_image(args.revision)
    username, hostname = args.host.rsplit("@", 1)
    client = paramiko.SSHClient()
    client.load_host_keys(str(Path.home() / ".ssh" / "known_hosts"))
    client.set_missing_host_key_policy(paramiko.RejectPolicy())
    password = getpass.getpass(f"Mot de passe SSH {args.host} (saisie masquee) : ")
    try:
        client.connect(hostname, username=username, password=password, allow_agent=False,
                       look_for_keys=False, timeout=15, auth_timeout=30)
        client.get_transport().set_keepalive(20)
        script = Path(__file__).with_name("deploy-portfolio-remote.sh").read_text(encoding="utf-8")
        payload = base64.b64encode(script.replace("\r\n", "\n").encode()).decode()
        command = (
            "set -eu; IFS= read -r PORTFOLIO_SUDO_PASSWORD; export PORTFOLIO_SUDO_PASSWORD; "
            "release_script=$(mktemp /tmp/portfolio-release.XXXXXX); "
            "trap 'rm -f \"$release_script\"' EXIT HUP INT TERM; printf %s "
            + shlex.quote(payload) + ' | base64 -d > "$release_script"; '
            + 'sh -n "$release_script"; sh "$release_script" ' + shlex.quote(args.revision)
        )
        stdin, stdout, _ = client.exec_command(command)
        channel = stdout.channel
        channel.set_combine_stderr(True)
        stdin.write(password + "\n")
        stdin.flush()
        channel.shutdown_write()
        while not channel.exit_status_ready() or channel.recv_ready():
            if channel.recv_ready():
                print(channel.recv(32768).decode("utf-8", errors="replace"), end="", flush=True)
            else:
                time.sleep(0.1)
        if channel.recv_exit_status() != 0:
            raise RuntimeError("NAS deployment failed; inspect the output above")
        print("Portfolio deployment verified.", flush=True)
    finally:
        password = None
        client.close()


if __name__ == "__main__":
    main()
