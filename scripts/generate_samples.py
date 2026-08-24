import os
import random
from PIL import Image, ImageDraw

samples_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'frontend', 'public', 'samples')
os.makedirs(samples_dir, exist_ok=True)

# 1. Pothole NH44
img1 = Image.new('RGB', (1280, 720), color=(45, 52, 64))
draw1 = ImageDraw.Draw(img1)
draw1.polygon([(400, 0), (880, 0), (1280, 720), (0, 720)], fill=(30, 36, 46))
draw1.line([(640, 0), (640, 720)], fill=(245, 158, 11), width=12)
draw1.ellipse([(420, 380), (680, 540)], fill=(12, 16, 24), outline=(120, 53, 15), width=6)
draw1.ellipse([(450, 410), (650, 510)], fill=(5, 8, 12))
for _ in range(5000):
    x = random.randint(0, 1279)
    y = random.randint(0, 719)
    draw1.point((x, y), fill=(random.randint(20, 70), random.randint(25, 75), random.randint(30, 80)))
img1.save(os.path.join(samples_dir, 'pothole_nh44.jpg'), quality=90)

# 2. Alligator Crack
img2 = Image.new('RGB', (1280, 720), color=(40, 46, 56))
draw2 = ImageDraw.Draw(img2)
draw2.polygon([(400, 0), (880, 0), (1280, 720), (0, 720)], fill=(32, 38, 48))
for _ in range(35):
    x1 = random.randint(400, 800)
    y1 = random.randint(350, 580)
    x2 = x1 + random.randint(-40, 40)
    y2 = y1 + random.randint(-30, 30)
    draw2.line([(x1, y1), (x2, y2)], fill=(15, 20, 28), width=3)
img2.save(os.path.join(samples_dir, 'crack_urban.jpg'), quality=90)

# 3. Waterlogged Hazard
img3 = Image.new('RGB', (1280, 720), color=(25, 32, 42))
draw3 = ImageDraw.Draw(img3)
draw3.polygon([(400, 0), (880, 0), (1280, 720), (0, 720)], fill=(22, 28, 38))
draw3.ellipse([(380, 360), (740, 560)], fill=(15, 35, 55), outline=(0, 180, 216), width=4)
draw3.ellipse([(430, 400), (690, 520)], fill=(10, 25, 40))
img3.save(os.path.join(samples_dir, 'waterlogged_hazard.jpg'), quality=90)

# 4. Before/After Patch
img4 = Image.new('RGB', (1280, 720), color=(38, 44, 54))
draw4 = ImageDraw.Draw(img4)
draw4.polygon([(400, 0), (880, 0), (1280, 720), (0, 720)], fill=(30, 36, 46))
draw4.ellipse([(420, 380), (680, 540)], fill=(20, 24, 30), outline=(50, 60, 75), width=5)
draw4.ellipse([(440, 400), (660, 520)], fill=(22, 26, 32))
img4.save(os.path.join(samples_dir, 'before_after_sample.jpg'), quality=90)

print(f"Sample images created successfully in {samples_dir}")
