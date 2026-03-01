#!/usr/bin/env python3
"""Fix standalone HTML: remove Manus trackers, add routing fix"""
import os

filepath = 'bitcoin-analyzer-standalone.html'
with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

original_size = len(content)

# 1. Remove Manus debug-collector.js
old = '            <script src="/__manus__/debug-collector.js" defer></script>\n'
content = content.replace(old, '')

# 2. Add routing fix before the main app script
routing_fix = (
    '    <script>\n'
    '      // Fix for standalone HTML routing - force path to "/"\n'
    '      if (window.location.pathname !== "/" && window.location.pathname.endsWith(".html")) {\n'
    '        history.replaceState(null, "", "/");\n'
    '      }\n'
    '    </script>\n'
)
content = content.replace(
    '<script id="manus-runtime">',
    routing_fix + '    <script id="manus-runtime">'
)

# 3. Remove Manus analytics script
analytics = (
    '    <script\n'
    '      defer\n'
    '      src="https://manus-analytics.com/umami"\n'
    '      data-website-id="1f80d5f0-81fb-438a-a737-485bbd7f6bfa"></script>\n'
)
content = content.replace(analytics, '')

# 4. Remove __MANUS_HOST_DEV__ flag
content = content.replace('window.__MANUS_HOST_DEV__ = false;\n', '')

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

new_size = len(content)
print(f"Original size: {original_size:,} bytes")
print(f"New size: {new_size:,} bytes")
print(f"Removed: {original_size - new_size:,} bytes")
print("Done! All fixes applied.")
