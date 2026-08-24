import os
import sys
import time
import subprocess
import urllib.request
import json

base_dir = os.path.dirname(os.path.dirname(__file__))
backend_dir = os.path.join(base_dir, 'backend')
uvicorn_bin = os.path.join(backend_dir, 'venv', 'Scripts', 'uvicorn.exe')

print("Starting FastAPI backend server on port 8005...")
proc = subprocess.Popen(
    [uvicorn_bin, 'app.main:app', '--port', '8005', '--host', '127.0.0.1'],
    cwd=backend_dir
)

time.sleep(3.0)

try:
    print("Testing / (root) endpoint...")
    with urllib.request.urlopen('http://127.0.0.1:8005/', timeout=5) as response:
        print("  [OK] Root Status:", response.status, json.loads(response.read().decode())["platform"])

    print("Testing /api/v1/health endpoint...")
    req = urllib.request.Request('http://127.0.0.1:8005/api/v1/health')
    with urllib.request.urlopen(req, timeout=5) as response:
        assert response.status == 200
        data = json.loads(response.read().decode())
        print("  [OK] Health Check Passed:", data["service"], "-", data["status"])

    print("Testing /api/v1/detection/samples endpoint...")
    with urllib.request.urlopen('http://127.0.0.1:8005/api/v1/detection/samples') as response:
        assert response.status == 200
        samples = json.loads(response.read().decode())
        print(f"  [OK] Sample Datasets Received ({len(samples)} samples)")

    print("Testing /api/v1/analytics/dashboard-metrics endpoint...")
    with urllib.request.urlopen('http://127.0.0.1:8005/api/v1/analytics/dashboard-metrics') as response:
        assert response.status == 200
        metrics = json.loads(response.read().decode())
        print(f"  [OK] Dashboard Metrics: Total Defects = {metrics['total_defects']}, Health Score = {metrics['average_road_health']}")

    print("Testing /api/v1/roads/ endpoint...")
    with urllib.request.urlopen('http://127.0.0.1:8005/api/v1/roads/') as response:
        assert response.status == 200
        roads = json.loads(response.read().decode())
        print(f"  [OK] Road Corridors Loaded ({len(roads)} corridors)")

    print("\nALL BACKEND API VERIFICATIONS PASSED 100% SUCCESSFULLY!")

finally:
    proc.terminate()
    proc.wait()
