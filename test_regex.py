import re, json
t = '[QUICK_REPLIES: ["Pass Internet", "Pass Appels", "Pass RS"]]'
m = re.search(r'\[QUICK_REPLIES:\s*(\[.*?\])\s*\]', t, re.DOTALL)
if m:
    print(m.group(1))
    try:
        print(json.loads(m.group(1)))
    except Exception as e:
        print(e)
