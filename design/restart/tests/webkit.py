#!/usr/bin/env python3
"""Opens an opening in WebKitGTK, the same engine family as Safari (not an iPhone itself).

Needs: apt-get install webkit2gtk-driver xvfb
Usage: xvfb-run -a -s "-screen 0 1600x1200x24" python3 design/restart/tests/webkit.py drop [shots_dir]
"""
import base64, json, os, socket, subprocess, sys, time, urllib.request

name, shots = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 else None)
here = os.path.dirname(os.path.abspath(__file__))
url = "file://" + os.path.join(os.path.dirname(here), f"opening-{name}.html")
with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); port = s.getsockname()[1]
driver = subprocess.Popen(["WebKitWebDriver", f"--port={port}"], env={**os.environ, "WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS": "1"})
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
bad = 0


def call(method, path, body=None):
    data = None if body is None else json.dumps(body).encode()
    request = urllib.request.Request(f"http://127.0.0.1:{port}{path}", data, {"Content-Type": "application/json"}, method=method)
    return json.load(opener.open(request, timeout=60))["value"]


def ok(condition, label, extra=""):
    global bad
    bad += not condition
    print("ok  " if condition else "FAIL", label, extra, flush=True)


try:
    time.sleep(1)
    caps = {"capabilities": {"alwaysMatch": {"webkitgtk:browserOptions": {
        "binary": "/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser", "args": ["--automation"]}}}}
    made = call("POST", "/session", caps)
    base = f"/session/{made['sessionId']}"
    print("engine", made["capabilities"].get("browserName"), made["capabilities"].get("browserVersion"))
    run = lambda js: call("POST", base + "/execute/sync", {"script": js, "args": []})
    shot = lambda: call("GET", base + "/screenshot")

    def save(label):
        if shots:
            os.makedirs(shots, exist_ok=True)
            open(f"{shots}/{name}-webkit-{label}.png", "wb").write(base64.b64decode(shot()))

    for label, width, height in (("computer", 1440, 960), ("phone", 390, 760)):
        call("POST", base + "/window/rect", {"width": width, "height": height})
        call("POST", base + "/url", {"url": url}); time.sleep(4)
        print("     page size", run("return innerWidth + 'x' + innerHeight"))
        save(label)
        a = shot(); time.sleep(.8)
        ok(a != shot(), f"{label}: the opening moves")
        ok(run("return document.documentElement.scrollWidth <= innerWidth"), f"{label}: no sideways scroll")
        run("[...document.querySelectorAll('[data-view=ios]')][0].click()"); time.sleep(3.5)
        words = run("const h=document.querySelector('h1');return (h.getAttribute('aria-label')||h.textContent).replace(/\\s+/g,' ').trim()").replace("’", "'")
        ok(words == "I'm Shady. I build iPhone apps that open fast and feel easy.", f"{label}: the iOS tab opens", words)
        save(label + "-ios")
        run("document.querySelector('#how').scrollIntoView()"); time.sleep(4)
        a = shot(); time.sleep(1.2)
        save(label + "-how")
        ok(a != shot(), f"{label}: the picture moves")
    call("DELETE", base)
finally:
    driver.terminate()
print(f"{bad} failed" if bad else "all passed")
sys.exit(bool(bad))
