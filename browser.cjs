const pw = require("playwright"),
  assert = require("node:assert");
(async () => {
  for (const name of (process.env.BROWSERS || "chromium,firefox,webkit").split(
    ",",
  )) {
    let browser;
    try {
      browser = await pw[
        ["edge", "chrome"].includes(name) ? "chromium" : name
      ].launch({
        executablePath: {
          webkit: process.env.WEBKIT,
          chrome: process.env.CHROME,
          edge: process.env.EDGE,
          chromium: "/usr/bin/chromium",
        }[name],
        ...(name === "firefox"
          ? {
              firefoxUserPrefs: {
                "media.cubeb.backend": "pulse",
                "media.cubeb_latency_playback_ms": 30,
              },
            }
          : {}),
      });
      const page = await browser.newPage({
        viewport: { width: 1366, height: 850 },
        hasTouch: true,
      });
      page.setDefaultTimeout(5000);
      page.on("pageerror", console.error);
      page.on("console", (m) => {
        if (m.type() === "error") console.log(m.text());
      });
      await page.addInitScript(() => {
        window.device = { id: "a", name: "test" };
        Object.defineProperty(navigator, "requestMIDIAccess", {
          value: async () => ({ inputs: new Map([["a", device]]) }),
        });
        const connect = AudioNode.prototype.connect;
        AudioNode.prototype.connect = function (dest, ...args) {
          if (dest === this.context.destination) {
            window.an = this.context.createAnalyser();
            connect.call(this, an);
          }
          return connect.call(this, dest, ...args);
        };
      });
      await page.goto("http://127.0.0.1:8071/");
      await page.waitForSelector("#Cutoff");
      await page.screenshot({ path: "/tmp/" + name + ".png" });
      await page.click("#start");
      await page.waitForFunction(() => window.an !== undefined);
      console.log(name, browser.version(), await page.textContent("#status"));
      await page.keyboard.down("a");
      await page.waitForFunction(() => an.context.currentTime > 0.6);
      await page.waitForTimeout(300);
      const level = await page.evaluate(() => {
        let a = new Float32Array(an.fftSize);
        an.getFloatTimeDomainData(a);
        return [
          Math.max(...a),
          an.context.baseLatency,
          an.context.outputLatency,
          an.context.state,
          an.context.currentTime,
        ];
      });
      console.log(
        level,
        await page.textContent("#status"),
        await page.locator(".lit").count(),
      );
      assert(level[0] > 0.001);
      await page.keyboard.up("a");
      await page.click("#midi");
      await page.waitForFunction(() => !!device.onmidimessage);
      await page.click("#learn");
      await page.click("#Cutoff");
      await page.evaluate(() => device.onmidimessage({ data: [176, 74, 127] }));
      assert.equal(await page.getAttribute("#Cutoff", "title"), "Cutoff 10000");
      await page.reload();
      await page.waitForSelector("#Cutoff");
      await page.click("#midi");
      await page.waitForFunction(() => !!device.onmidimessage);
      await page.evaluate(() => {
        for (let data of [
          [176, 74, 127],
          [144, 60, 112],
          [176, 64, 127],
          [128, 60, 0],
        ])
          device.onmidimessage({ data });
      });
      assert.equal(await page.getAttribute("#Cutoff", "title"), "Cutoff 10000");
      assert.equal(await page.locator(".lit").count(), 1);
      await page.click("#panic");
      assert.equal(await page.locator(".lit").count(), 0);
      assert.equal(await page.locator("#bank option").count(), 32);
      for (let index = 0; index < 32; index++)
        await page.selectOption("#bank", { index });
      await page.click("#dice");
      const cutoff = await page.getAttribute("#Cutoff", "title");
      page.once("dialog", (d) => d.accept("Test"));
      await page.click("#save");
      const download = page.waitForEvent("download");
      await page.click("#store");
      const saved = await (await download).path();
      await page.selectOption("#bank", { index: 0 });
      await page.setInputFiles("#file", saved);
      await page.waitForFunction(
        () => document.querySelector("#status").textContent === "Import OK",
      );
      assert.equal(await page.getAttribute("#Cutoff", "title"), cutoff);
      await page.selectOption("#bank", { index: 0 });
      if (["chromium", "chrome", "edge"].includes(name)) {
        const c = await page.context().newCDPSession(page),
          { x, y } = await page.locator("#keys").boundingBox();
        await c.send("Input.dispatchTouchEvent", {
          type: "touchStart",
          touchPoints: [
            { x: x + 20, y: y + 120 },
            { x: x + 160, y: y + 120 },
          ],
        });
        await page.waitForTimeout(100);
        assert.equal(await page.locator(".lit").count(), 2);
        await c.send("Input.dispatchTouchEvent", {
          type: "touchEnd",
          touchPoints: [],
        });
        await page.waitForTimeout(100);
        assert.equal(await page.locator(".lit").count(), 0);
        await page.setViewportSize({ width: 390, height: 844 });
        await page.screenshot({ path: "/tmp/mobile.png", fullPage: true });
      }
      console.log(name, "passed");
    } catch (e) {
      console.log(name, String(e).slice(0, 480));
      process.exitCode = 1;
    } finally {
      await browser?.close();
    }
  }
})();
