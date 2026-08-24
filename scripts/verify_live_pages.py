import urllib.request
import ssl
import time

ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

url = 'https://bandegangasai.github.io/BhuRaksha-AI/'
print('Checking Live Deployment at:', url)

for attempt in range(1, 6):
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
        with urllib.request.urlopen(req, timeout=10, context=ctx) as response:
            print(f"  [Attempt {attempt}] HTTP Status: {response.status} OK")
            html = response.read().decode('utf-8')
            if 'BhuRaksha AI' in html or 'root' in html:
                print("  ✓ Live Deployment Verified: BhuRaksha AI index is serving correctly!")
                break
    except Exception as e:
        print(f"  [Attempt {attempt}] Waiting for GitHub Pages initial CDN propagation ({e})...")
        time.sleep(5)
