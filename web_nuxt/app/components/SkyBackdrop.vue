<template>
  <!-- Only transforms and opacity move here, so the browser does it without repainting the page. -->
  <div class="sky" aria-hidden="true">
    <div class="glow" />
    <div class="stars far" />
    <div class="stars near" />
    <div class="orbits">
      <i style="--size: 24rem; --time: 90s; --planet: 7px; --color: #ffd98a; --from: 200deg" />
      <i style="--size: 40rem; --time: 150s; --planet: 11px; --color: #86d4f5; --from: 145deg" />
      <i style="--size: 60rem; --time: 240s; --planet: 6px; --color: #f5f8ff; --from: 170deg" />
      <i style="--size: 84rem; --time: 360s; --planet: 9px; --color: #7f9cf0; --from: 155deg" />
    </div>
    <div class="meteor" />
  </div>
</template>

<style scoped>
.sky {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}
.glow {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(58rem 34rem at 88% -6%, rgb(44 104 176 / 0.38), transparent 70%),
    radial-gradient(50rem 30rem at -6% 46%, rgb(30 92 132 / 0.24), transparent 70%),
    radial-gradient(70rem 26rem at 60% 110%, rgb(58 62 150 / 0.3), transparent 70%);
}

/* One square of stars, repeated. It rises by its own height, so the loop has no seam. */
.stars {
  --tile: 560px;
  position: absolute;
  inset: 0 0 calc(-1 * var(--tile));
  background-size: var(--tile) var(--tile);
  animation: rise 160s linear infinite;
  will-change: transform;
}
.far {
  opacity: 0.75;
  background-image:
    radial-gradient(1px 1px at 42px 66px, #fff, transparent), radial-gradient(1px 1px at 132px 244px, #cfe6ff, transparent),
    radial-gradient(1px 1px at 208px 118px, #fff, transparent), radial-gradient(1px 1px at 276px 402px, #cfe6ff, transparent),
    radial-gradient(1px 1px at 334px 52px, #fff, transparent), radial-gradient(1px 1px at 388px 286px, #ffe9bf, transparent),
    radial-gradient(1px 1px at 452px 482px, #fff, transparent), radial-gradient(1px 1px at 506px 172px, #cfe6ff, transparent),
    radial-gradient(1px 1px at 88px 498px, #fff, transparent), radial-gradient(1px 1px at 538px 356px, #fff, transparent),
    radial-gradient(1px 1px at 20px 348px, #cfe6ff, transparent), radial-gradient(1px 1px at 240px 540px, #fff, transparent);
}
.near {
  --tile: 820px;
  background-image:
    radial-gradient(1.6px 1.6px at 96px 180px, #fff, transparent), radial-gradient(2px 2px at 318px 612px, #bfe8ff, transparent),
    radial-gradient(1.6px 1.6px at 540px 92px, #ffe2a6, transparent), radial-gradient(1.6px 1.6px at 704px 438px, #fff, transparent),
    radial-gradient(2px 2px at 420px 330px, #fff, transparent), radial-gradient(1.6px 1.6px at 180px 742px, #bfe8ff, transparent);
  animation: rise 110s linear infinite, twinkle 7s ease-in-out infinite alternate;
  will-change: transform, opacity;
}

.orbits {
  position: absolute;
  top: 4rem;
  right: 6%;
}
.orbits i {
  position: absolute;
  width: var(--size);
  height: var(--size);
  margin: calc(var(--size) / -2);
  border: 1px solid rgb(134 212 245 / 0.13);
  border-radius: 50%;
  transform: rotate(var(--from));
  animation: orbit var(--time) linear infinite;
  will-change: transform;
}
.orbits i::after {
  content: '';
  position: absolute;
  left: calc(50% - var(--planet) / 2);
  top: calc(var(--planet) / -2);
  width: var(--planet);
  height: var(--planet);
  border-radius: 50%;
  background: var(--color);
  box-shadow: 0 0 14px 2px var(--color);
}

.meteor {
  position: absolute;
  top: 12%;
  left: 62%;
  width: 9rem;
  height: 1px;
  background: linear-gradient(90deg, #fff, transparent);
  opacity: 0;
  transform: rotate(-32deg);
  animation: meteor 17s linear 4s infinite;
}

@keyframes rise { to { transform: translate3d(0, calc(-1 * var(--tile)), 0); } }
@keyframes twinkle { from { opacity: 0.95; } to { opacity: 0.45; } }
@keyframes orbit { to { transform: rotate(calc(var(--from) + 360deg)); } }
@keyframes meteor {
  0% { opacity: 0; transform: rotate(-32deg) translateX(0); }
  1% { opacity: 0.9; }
  6%, 100% { opacity: 0; transform: rotate(-32deg) translateX(-34rem); }
}
@media (max-width: 767px) {
  .orbits { top: 2rem; right: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .stars, .orbits i, .meteor { animation: none; }
}
</style>
