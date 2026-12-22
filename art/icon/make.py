# The On the Record app icon: the arms of Northmark (the shield on the
# courtroom wall, art/court/corner.py) in brass on an ink navy tile.
# Writes icon.svg (rounded tile: favicon, install icons) and icon-full.svg
# (full square: iOS home screen, Android maskable). Then run
#   node tools/icons.cjs
# to make the PNGs in public/icons/. Plain Python, no packages.
import math

def star(cx, cy, r_out, r_in, points=8, turn=-90):
    pts = []
    for i in range(points * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(turn + i * 180 / points)
        pts.append(f'{cx + r * math.cos(a):.1f},{cy + r * math.sin(a):.1f}')
    return 'M' + ' L'.join(pts) + ' Z'

def wave(x0, x1, y, amp, thick, periods=1.5, steps=48):
    top, bottom = [], []
    for i in range(steps + 1):
        x = x0 + (x1 - x0) * i / steps
        dy = amp * math.sin(2 * math.pi * periods * i / steps + math.pi)
        top.append(f'{x:.1f},{y + dy - thick / 2:.1f}')
        bottom.append(f'{x:.1f},{y + dy + thick / 2:.1f}')
    return 'M' + ' L'.join(top) + ' L' + ' L'.join(reversed(bottom)) + ' Z'

# The shield: flat top with rounded corners, straight sides, a soft point.
SHIELD = 'M300 258 Q300 228 330 228 L694 228 Q724 228 724 258 L724 520 Q724 712 512 806 Q300 712 300 520 Z'
INNER = 'M330 262 Q330 256 336 256 L688 256 Q694 256 694 262 L694 520 Q694 690 512 774 Q330 690 330 520 Z'

def svg(rounded):
    rx = 228 if rounded else 0
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024">
  <!-- On the Record app icon ({'rounded tile' if rounded else 'full square'}): the arms of Northmark. Made by art/icon/make.py. -->
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.8" y2="1">
      <stop offset="0" stop-color="#24344a"/>
      <stop offset="0.5" stop-color="#161e29"/>
      <stop offset="1" stop-color="#0f141b"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.44" r="0.48">
      <stop offset="0" stop-color="#c9a45c" stop-opacity="0.26"/>
      <stop offset="0.55" stop-color="#8fb3d9" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#8fb3d9" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="gold" x1="0" y1="0" x2="0.35" y2="1">
      <stop offset="0" stop-color="#e6c988"/>
      <stop offset="0.55" stop-color="#c9a45c"/>
      <stop offset="1" stop-color="#97743a"/>
    </linearGradient>
    <linearGradient id="ivory" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#f2ecdf"/>
    </linearGradient>
    <linearGradient id="sheen" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="0.28"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
    </linearGradient>
    <clipPath id="field"><path d="{INNER}"/></clipPath>
    <filter id="shadow" x="-30%" y="-20%" width="160%" height="150%">
      <feDropShadow dx="0" dy="22" stdDeviation="26" flood-color="#05080c" flood-opacity="0.55"/>
    </filter>
  </defs>
  <rect width="1024" height="1024" rx="{rx}" fill="url(#bg)"/>
  <rect width="1024" height="1024" rx="{rx}" fill="url(#glow)"/>
  <!-- 1.12x about the shield's middle: still inside the maskable safe circle (radius 410) -->
  <g transform="translate(512 517) scale(1.12) translate(-512 -517)">
  <path d="{SHIELD}" fill="url(#gold)" filter="url(#shadow)"/>
  <path d="{INNER}" fill="none" stroke="#fff6e0" stroke-opacity="0.55" stroke-width="6"/>
  <g clip-path="url(#field)">
    <path d="{star(512, 410, 104, 44)}" fill="url(#ivory)"/>
    <path d="{wave(300, 724, 586, 26, 58)}" fill="url(#ivory)"/>
    <path d="{SHIELD}" fill="url(#sheen)"/>
  </g>
  </g>
  {'<rect x="3" y="3" width="1018" height="1018" rx="226" fill="none" stroke="#ffffff" stroke-opacity="0.07" stroke-width="6"/>' if rounded else ''}
</svg>
'''

open('icon.svg', 'w').write(svg(True))
open('icon-full.svg', 'w').write(svg(False))
