"""Builds the Neon Trust app icons: SVG masters plus PNG exports (via rsvg-convert)."""
import os, subprocess, sys

out = sys.argv[1]
os.makedirs(out, exist_ok=True)

DEFS = """
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#07041a"/><stop offset=".62" stop-color="#170640"/><stop offset="1" stop-color="#3a0c5e"/>
  </linearGradient>
  <radialGradient id="neb1" cx="120" cy="130" r="220" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#ff3ec8" stop-opacity=".32"/><stop offset="1" stop-color="#ff3ec8" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="neb2" cx="420" cy="300" r="230" gradientUnits="userSpaceOnUse">
    <stop offset="0" stop-color="#3ef6ff" stop-opacity=".18"/><stop offset="1" stop-color="#3ef6ff" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffd36b"/><stop offset=".55" stop-color="#ff6a9a"/><stop offset="1" stop-color="#c02cc8"/>
  </linearGradient>
  <linearGradient id="flame" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#ff3ec8" stop-opacity="0"/><stop offset=".6" stop-color="#ff9a3e"/><stop offset="1" stop-color="#fff6b0"/>
  </linearGradient>
  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="9" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
</defs>
"""

STARS = "".join(
    f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6dcff" opacity="{o}"/>'
    for x, y, r, o in [(64, 70, 3, .9), (150, 40, 2, .6), (250, 92, 2.5, .8), (420, 60, 3, .9), (470, 150, 2, .6),
                       (40, 200, 2, .5), (96, 300, 2.5, .7), (330, 170, 2, .6), (455, 250, 2.5, .7), (200, 170, 1.8, .5)])

# columns (asteroid pillars) on the right, framing the gap the rocket flies through
COL = """
<g filter="url(#glow)" stroke="#ff5ad2" stroke-width="7" fill="#2a0838">
  <rect x="384" y="-20" width="88" height="150"/>
  <rect x="370" y="112" width="116" height="38" rx="9" fill="#1c0730"/>
  <rect x="384" y="356" width="88" height="80"/>
  <rect x="370" y="330" width="116" height="38" rx="9" fill="#1c0730"/>
</g>
<g fill="#ffe14d" filter="url(#glow)">
  <circle cx="404" cy="131" r="5"/><circle cx="428" cy="131" r="5"/><circle cx="452" cy="131" r="5"/>
  <circle cx="404" cy="349" r="5"/><circle cx="428" cy="349" r="5"/><circle cx="452" cy="349" r="5"/>
</g>
"""

GROUND = """
<rect x="0" y="420" width="512" height="92" fill="#0b0418"/>
<g stroke="#3ef6ff" stroke-opacity=".5" stroke-width="3">
  <path d="M256 420 L256 512 M206 420 L56 512 M306 420 L456 512 M156 420 L-144 512 M356 420 L656 512"/>
</g>
<g stroke="#ff3ec8" stroke-opacity=".55" stroke-width="3"><path d="M0 446 H512 M0 482 H512"/></g>
<path d="M0 420 H512" stroke="#8ffbff" stroke-width="6" filter="url(#glow)"/>
"""

# rocket uses the same geometry as the in-game sprite, scaled up
ROCKET = """
<g transform="translate(236 262) rotate(-27) scale(6.4) translate(2 0)">
  <path d="M-15 -5 Q-26 -4 -40 0 Q-26 4 -15 5 Z" fill="url(#flame)" filter="url(#soft)" opacity=".9"/>
  <path d="M-15 -4.2 Q-24 -3.2 -36 0 Q-24 3.2 -15 4.2 Z" fill="url(#flame)"/>
  <g filter="url(#glow)" stroke-linejoin="round">
    <path d="M-12 -8 L-20 -16 L-4 -8 Z M-12 8 L-20 16 L-4 8 Z" fill="#22072e" stroke="#ff5ad2" stroke-width="1.7"/>
    <path d="M-14 -8 L3 -8 Q15 -7 20 0 Q15 7 3 8 L-14 8 Z" fill="#0a1a30" stroke="#6ffaff" stroke-width="1.9"/>
    <rect x="-17" y="-5" width="3" height="10" fill="#ff5ad2"/>
    <circle cx="5" cy="0" r="3.9" fill="#4a3a20" stroke="#ffe14d" stroke-width="1.6"/>
  </g>
  <path d="M-8 -7.2 V7.2" stroke="#3ef6ff" stroke-opacity=".5" stroke-width="1"/>
</g>
"""

SCENE = f"""
<rect width="512" height="512" fill="url(#sky)"/>
<rect width="512" height="512" fill="url(#neb1)"/><rect width="512" height="512" fill="url(#neb2)"/>
{STARS}
<g clip-path="url(#above)">
  <circle cx="120" cy="424" r="86" fill="url(#sun)" filter="url(#glow)"/>
  <g fill="#170640"><rect x="30" y="378" width="180" height="5"/><rect x="30" y="394" width="180" height="7"/><rect x="30" y="410" width="180" height="9"/></g>
</g>
{GROUND}
{COL}
{ROCKET}
"""

CLIP = '<clipPath id="above"><rect width="512" height="420"/></clipPath>'


def svg(inner, extra_defs=""):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">'
            f'{DEFS}<defs>{CLIP}{extra_defs}</defs>{inner}</svg>')


# "any" icon: rounded square with a neon rim
regular = svg(
    f'<g clip-path="url(#round)">{SCENE}</g>'
    '<rect x="6" y="6" width="500" height="500" rx="110" fill="none" stroke="#3ef6ff" stroke-opacity=".55" stroke-width="5"/>',
    '<clipPath id="round"><rect width="512" height="512" rx="112"/></clipPath>')

# maskable / apple: full bleed; rocket sits inside the central safe zone, columns may be cropped by the mask
maskable = svg(SCENE)

# favicon: simplified, reads at 16-32px
fav = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
       '<rect width="64" height="64" rx="14" fill="#120534"/>'
       '<g transform="translate(31 33) rotate(-27) scale(1.25)" stroke-linejoin="round">'
       '<path d="M-15 -4 Q-22 -3 -27 0 Q-22 3 -15 4 Z" fill="#ff9a3e"/>'
       '<path d="M-12 -8 L-19 -15 L-4 -8 Z M-12 8 L-19 15 L-4 8 Z" fill="#ff3ec8"/>'
       '<path d="M-14 -8 L3 -8 Q15 -7 20 0 Q15 7 3 8 L-14 8 Z" fill="#0a1a30" stroke="#6ffaff" stroke-width="2.6"/>'
       '<circle cx="5" cy="0" r="3.6" fill="#ffe14d"/></g></svg>')

files = {"icon.svg": regular, "icon-maskable.svg": maskable, "favicon.svg": fav}
for name, data in files.items():
    with open(os.path.join(out, name), "w") as f:
        f.write(data)


def png(src, name, size):
    subprocess.run(["rsvg-convert", "-w", str(size), "-h", str(size), "-o", os.path.join(out, name),
                    os.path.join(out, src)], check=True)


png("icon.svg", "icon-192.png", 192)
png("icon.svg", "icon-512.png", 512)
png("icon-maskable.svg", "icon-maskable-192.png", 192)
png("icon-maskable.svg", "icon-maskable-512.png", 512)
png("icon-maskable.svg", "apple-touch-icon.png", 180)
png("favicon.svg", "favicon-32.png", 32)
print("ok")
