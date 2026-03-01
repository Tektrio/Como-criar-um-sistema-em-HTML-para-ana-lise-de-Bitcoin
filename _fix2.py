#!/usr/bin/env python3
"""Fix standalone HTML: remove debug-collector, dedupe routing fix"""
import re

filepath = '/Users/luizlopes/Downloads/bitcoin html/Como criar um sistema em HTML para análise de Bitcoin/bitcoin-analyzer-standalone.html'

with open(filepath, 'r', encoding='utf-8') as f:
    content = f.read()

original_size = len(content)

# 1. Remove ANY line containing debug-collector.js
content = re.sub(r'[^\n]*debug-collector\.js[^\n]*\n', '', content)

# 2. Remove duplicate routing fix blocks - keep only the first one
# Find all routing fix script blocks
routing_pattern = r'    <script>\n      // Fix for standalone HTML routing[^<]*</script>\n'
matches = list(re.finditer(routing_pattern, content))
if len(matches) > 1:
    # Remove all but the first match (process in reverse to preserve indices)
    for m in reversed(matches[1:]):
        content = content[:m.start()] + content[m.end():]
    print(f"Removed {len(matches)-1} duplicate routing fix block(s)")

# 3. Remove __MANUS_HOST_DEV__
content = content.replace('window.__MANUS_HOST_DEV__ = false;\n', '')

with open(filepath, 'w', encoding='utf-8') as f:
    f.write(content)

new_size = len(content)
print(f"Original size: {original_size:,} bytes")
print(f"New size: {new_size:,} bytes")
print(f"Diff: {new_size - original_size:,} bytes")
print("Done!")
