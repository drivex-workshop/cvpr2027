/**
 * Animated dot grid, matching the hero of https://drivex.network:
 * dots drift slightly and light up around the cursor.
 * One fixed canvas covers the viewport; the grid scrolls with the page.
 */
(function () {
  "use strict";

  var canvas = document.querySelector("[data-dot-canvas]");
  if (!canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var SPACING = 40;
  var GLOW = 180;
  var darkAreas = document.querySelectorAll(".drivex-hero, .site-footer");
  var mouse = { x: 0, y: 0, active: false };
  var width = 0;
  var height = 0;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = document.documentElement.clientWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Stable pseudo-random value in [0, 1) per grid cell, so dots keep their motion while scrolling.
  function noise(col, row) {
    var n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }

  function render(t) {
    var time = t * 0.0006;
    var scroll = window.scrollY;
    var dark = Array.prototype.map.call(darkAreas, function (el) { return el.getBoundingClientRect(); });

    ctx.clearRect(0, 0, width, height);

    if (mouse.active) {
      var glow = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, GLOW);
      glow.addColorStop(0, "rgba(6, 182, 212, 0.18)");
      glow.addColorStop(0.55, "rgba(6, 182, 212, 0.05)");
      glow.addColorStop(1, "rgba(6, 182, 212, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(mouse.x - GLOW, mouse.y - GLOW, GLOW * 2, GLOW * 2);
    }

    var firstRow = Math.floor(scroll / SPACING);
    var lastRow = Math.ceil((scroll + height) / SPACING);
    var cols = Math.ceil(width / SPACING);

    for (var row = firstRow; row <= lastRow; row++) {
      var baseY = row * SPACING - scroll;
      var onDark = dark.some(function (r) { return baseY >= r.top && baseY < r.bottom; });

      for (var col = 0; col <= cols; col++) {
        var rnd = noise(col, row);
        var angle = time * (0.6 + rnd * 0.7) + rnd * Math.PI * 20;
        var x = col * SPACING + Math.cos(angle) * 1.6;
        var y = baseY + Math.sin(angle) * 1.6;
        var alpha = onDark ? 0.28 : 0.18;
        var radius = 1;
        var color = onDark ? "190, 235, 245" : "15, 53, 87";

        if (mouse.active) {
          var k = 1 - Math.hypot(x - mouse.x, y - mouse.y) / GLOW;
          if (k > 0) {
            alpha += k * 0.55;
            radius += k * 1.6;
            if (k > 0.4) color = onDark ? "65, 220, 235" : "6, 182, 212";
          }
        }

        ctx.fillStyle = "rgba(" + color + "," + alpha + ")";
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    window.requestAnimationFrame(render);
  }

  window.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch") return;
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
  }, { passive: true });
  document.documentElement.addEventListener("mouseleave", function () { mouse.active = false; });
  window.addEventListener("resize", resize);

  resize();
  window.requestAnimationFrame(render);
})();
