import os
import subprocess
import requests
import certifi
import urllib3

urllib3.disable_warnings()

# 1. Fetch token from git credential helper
p = subprocess.Popen(['git', 'credential', 'fill'], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
stdout, stderr = p.communicate(input='protocol=https\nhost=github.com\n\n')

token = None
for line in stdout.splitlines():
    if line.startswith('password='):
        token = line.split('=', 1)[1]

base_dir = os.path.dirname(os.path.dirname(__file__))
dist_dir = os.path.join(base_dir, 'frontend', 'dist')

print(f"Deploying {dist_dir} to gh-pages branch...")

# Push dist to gh-pages branch
commands = [
    'git init',
    'git branch -M gh-pages',
    'git add -A',
    'git commit -m "deploy: update live production build"',
    f'git remote add origin https://{token}@github.com/bandegangasai/BhuRaksha-AI.git',
    'git push -f origin gh-pages'
]

full_cmd = " && ".join(commands)
res = subprocess.run(full_cmd, shell=True, cwd=dist_dir, capture_output=True, text=True)
print("Git Push Output:", res.stdout, res.stderr)

if token:
    print("Enabling GitHub Pages on repository via GitHub API...")
    headers = {
        'Authorization': f'token {token}',
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'BhuRaksha-AI-Agent'
    }
    pages_payload = {
        'source': {
            'branch': 'gh-pages',
            'path': '/'
        }
    }
    pages_res = requests.post('https://api.github.com/repos/bandegangasai/BhuRaksha-AI/pages', json=pages_payload, headers=headers, verify=False)
    print("GitHub Pages API Response Status:", pages_res.status_code)
    print("GitHub Pages Info:", pages_res.text[:300])
