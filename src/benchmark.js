// ---------------------------------------------------------------
// Benchmark mode: open the page with ?benchmark at the end of the URL,
// e.g. https://localhost:5173/webxr-gallery/?benchmark
//
// The camera flies a fixed loop around the room so every run sees the
// same scene. It records:
//   • load time          – page start → first frame drawn
//   • display FPS        – real frames per second (capped by the screen's refresh rate)
//   • frame cost         – time to draw one frame incl. waiting for the GPU,
//                          NOT capped by the refresh rate → shows how much headroom there is
//   • scene size         – draw calls, triangles, textures
// Results appear on screen, in the console, and in window.__benchmark.
// Add &seconds=20 to change the run length (default 10).
// ---------------------------------------------------------------

export function isBenchmark() {
  return new URLSearchParams(location.search).has('benchmark');
}

export function createBenchmark({ renderer, camera }) {
  const params = new URLSearchParams(location.search);
  const WARMUP = 1; // seconds ignored at the start (shader compile, texture upload)
  const DURATION = Number(params.get('seconds')) || 10;

  const gl = renderer.getContext();
  const pixel = new Uint8Array(4);
  const intervals = [];
  const costs = [];
  let start = null;
  let lastT = null;
  let loadTime = null;
  let frameStart = 0;
  let done = false;
  let info = null;

  const panel = document.createElement('pre');
  panel.style.cssText =
    'position:fixed;top:12px;left:12px;margin:0;padding:12px 14px;background:rgba(0,0,0,.75);' +
    'color:#7CFC9A;font:13px/1.45 ui-monospace,Menlo,monospace;border-radius:8px;z-index:1000;white-space:pre';
  panel.textContent = 'Benchmark running…';
  document.body.appendChild(panel);

  function beforeRender(t) {
    if (done) return;
    if (start === null) start = t;
    const elapsed = (t - start) / 1000;

    // Same camera path every run: one full lap around the room
    const a = (elapsed / (WARMUP + DURATION)) * Math.PI * 2;
    camera.position.set(Math.sin(a) * 2.5, 1.6, Math.cos(a) * 3);
    camera.lookAt(Math.sin(a + 0.9) * 5, 1.5, Math.cos(a + 0.9) * 6);

    if (elapsed > WARMUP && lastT !== null) intervals.push(t - lastT);
    lastT = t;
    frameStart = performance.now();
  }

  function afterRender() {
    if (done) return;
    // Reading one pixel forces the CPU to wait until the GPU has finished this frame,
    // so the measured time covers the whole frame, not just sending commands.
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
    const cost = performance.now() - frameStart;
    if (loadTime === null) loadTime = performance.now();

    const elapsed = (lastT - start) / 1000;
    if (elapsed > WARMUP) costs.push(cost);
    if (!info) info = { ...renderer.info.render, ...renderer.info.memory };

    if (elapsed < WARMUP + DURATION) {
      panel.textContent = `Benchmark running… ${Math.max(0, DURATION + WARMUP - elapsed).toFixed(1)}s left`;
    } else {
      done = true;
      report();
    }
  }

  function report() {
    const pct = (arr, p) => {
      const s = [...arr].sort((x, y) => x - y);
      return s[Math.min(s.length - 1, Math.floor((p / 100) * s.length))];
    };
    const avg = (arr) => arr.reduce((x, y) => x + y, 0) / arr.length;
    const glInfo = gl.getExtension('WEBGL_debug_renderer_info');
    const gpu = glInfo ? gl.getParameter(glInfo.UNMASKED_RENDERER_WEBGL) : 'unknown';

    const r = {
      gpu,
      resolution: `${renderer.domElement.width}x${renderer.domElement.height}`,
      seconds: DURATION,
      frames: intervals.length,
      loadTimeMs: Math.round(loadTime),
      displayFps: +(1000 / avg(intervals)).toFixed(1),
      frameIntervalP95Ms: +pct(intervals, 95).toFixed(2),
      frameCostMedianMs: +pct(costs, 50).toFixed(2),
      frameCostP95Ms: +pct(costs, 95).toFixed(2),
      frameCostP99Ms: +pct(costs, 99).toFixed(2),
      maxFpsEstimate: Math.round(1000 / pct(costs, 50)),
      under72HzBudgetPct: +((costs.filter((c) => c <= 1000 / 72).length / costs.length) * 100).toFixed(1),
      under90HzBudgetPct: +((costs.filter((c) => c <= 1000 / 90).length / costs.length) * 100).toFixed(1),
      drawCalls: info.calls,
      triangles: info.triangles,
      geometries: info.geometries,
      textures: info.textures,
    };

    window.__benchmark = r;
    console.log('BENCHMARK_RESULT ' + JSON.stringify(r));
    panel.textContent = [
      'WebXR Gallery — benchmark',
      `GPU               ${r.gpu}`,
      `Resolution        ${r.resolution}`,
      `Load time         ${r.loadTimeMs} ms`,
      `Display FPS       ${r.displayFps}  (capped by screen refresh)`,
      `Frame cost        median ${r.frameCostMedianMs} ms · p95 ${r.frameCostP95Ms} ms · p99 ${r.frameCostP99Ms} ms`,
      `Max FPS (est.)    ${r.maxFpsEstimate}`,
      `Frames ≤ 13.9 ms  ${r.under72HzBudgetPct}%  (Quest 72 Hz budget)`,
      `Frames ≤ 11.1 ms  ${r.under90HzBudgetPct}%  (90 Hz budget)`,
      `Draw calls        ${r.drawCalls}`,
      `Triangles         ${r.triangles.toLocaleString()}`,
      `Textures          ${r.textures}`,
    ].join('\n');
  }

  return { beforeRender, afterRender };
}
