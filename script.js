"use strict";

const welcome = document.querySelector("#welcome");
const bouquetScreen = document.querySelector("#bouquet-screen");
const roseHeads = document.querySelector("#rose-heads");
const stems = document.querySelector("#bouquet-stems");
const foliage = document.querySelector("#bouquet-foliage");
const petalsContainer = document.querySelector("#floating-petals");
const letter = document.querySelector("#letter");
const status = document.querySelector("#status");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
let bloomTimers = [];

const rosePlan = [
  { x: 50, y: 19, size: 96, delay: 0.18, tilt: -4, bright: "#d45d63", mid: "#a52d44", dark: "#621a30", core: "#681a31" },
  { x: 33, y: 28, size: 94, delay: 0.48, tilt: 5, bright: "#d96a6a", mid: "#a83249", dark: "#641b31", core: "#6d1b32" },
  { x: 67, y: 28, size: 96, delay: 0.76, tilt: -5, bright: "#c94c5b", mid: "#91253c", dark: "#58182c", core: "#5e182e" },
  { x: 18, y: 40, size: 84, delay: 1.02, tilt: 4, bright: "#d66c6e", mid: "#a53449", dark: "#681c32", core: "#6c1a31" },
  { x: 39, y: 40, size: 102, delay: 1.27, tilt: -3, bright: "#dc6667", mid: "#a72c43", dark: "#61182c", core: "#69172e" },
  { x: 61, y: 40, size: 100, delay: 1.52, tilt: 3, bright: "#d75460", mid: "#97243c", dark: "#571629", core: "#61172d" },
  { x: 82, y: 40, size: 84, delay: 1.77, tilt: -4, bright: "#d96b6a", mid: "#a33148", dark: "#641b32", core: "#6a1a31" },
  { x: 32, y: 53, size: 86, delay: 2.02, tilt: 5, bright: "#ce5961", mid: "#94243b", dark: "#5c182d", core: "#62182d" },
  { x: 68, y: 53, size: 86, delay: 2.27, tilt: -5, bright: "#d65e64", mid: "#9d2941", dark: "#5e182e", core: "#64192f" }
];

const leafPlan = [
  { x: 145, y: 218, angle: -35, scale: 1.05 }, { x: 171, y: 247, angle: 150, scale: .85 },
  { x: 198, y: 273, angle: -25, scale: .9 }, { x: 223, y: 301, angle: 145, scale: .78 },
  { x: 455, y: 218, angle: 35, scale: 1.05 }, { x: 429, y: 247, angle: -150, scale: .85 },
  { x: 402, y: 273, angle: 25, scale: .9 }, { x: 377, y: 301, angle: -145, scale: .78 },
  { x: 255, y: 282, angle: -48, scale: .73 }, { x: 345, y: 282, angle: 48, scale: .73 },
  { x: 190, y: 324, angle: 145, scale: .72 }, { x: 410, y: 324, angle: -145, scale: .72 },
  { x: 270, y: 326, angle: -35, scale: .66 }, { x: 330, y: 326, angle: 35, scale: .66 }
];

function svgElement(name, attributes) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function appendRosePetals(group, count, path, className, angleOffset = 0, gradientId) {
  for (let index = 0; index < count; index += 1) {
    const angle = angleOffset + (360 / count) * index;
    const petalGroup = svgElement("g", { transform: `rotate(${angle} 60 60)` });
    const petal = svgElement("path", {
      class: `rose-petal ${className}`,
      d: path,
      fill: `url(#${gradientId})`
    });
    petalGroup.appendChild(petal);
    group.appendChild(petalGroup);
  }
}

function makeRose(rose, index) {
  const head = document.createElement("div");
  head.className = "rose-head";
  head.style.setProperty("--rose-x", `${rose.x}%`);
  head.style.setProperty("--rose-y", `${rose.y}%`);
  head.style.setProperty("--rose-size", `clamp(74px, ${rose.size / 4.3}vw, ${rose.size}px)`);
  head.style.setProperty("--rose-tilt", `${rose.tilt}deg`);
  head.style.setProperty("--petal-edge", rose.dark);

  const svg = svgElement("svg", {
    class: "rose-head__svg",
    viewBox: "0 0 120 120",
    role: "presentation",
    focusable: "false"
  });
  const defs = svgElement("defs", {});
  const gradients = [
    { id: `rose-outer-${index}`, stops: [[0, rose.bright], [.52, rose.mid], [1, rose.dark]] },
    { id: `rose-middle-${index}`, stops: [[0, rose.bright], [.62, rose.mid], [1, rose.dark]] },
    { id: `rose-inner-${index}`, stops: [[0, "#f5aaa0"], [.55, rose.bright], [1, rose.mid]] }
  ];
  gradients.forEach((gradient) => {
    const radial = svgElement("radialGradient", { id: gradient.id, cx: ".38", cy: ".27", r: ".8" });
    gradient.stops.forEach(([offset, color]) => {
      radial.appendChild(svgElement("stop", { offset: `${offset * 100}%`, "stop-color": color }));
    });
    defs.appendChild(radial);
  });
  svg.appendChild(defs);

  const sepals = svgElement("g", {});
  for (let sepal = 0; sepal < 5; sepal += 1) {
    sepals.appendChild(svgElement("path", {
      class: "rose-sepal",
      d: "M60 64 C52 67 45 79 46 89 C55 82 59 73 60 64Z",
      transform: `rotate(${sepal * 72} 60 60)`
    }));
  }
  svg.appendChild(sepals);

  const petals = svgElement("g", {});
  appendRosePetals(
    petals, 9,
    "M60 67 C43 63 31 48 33 32 C35 18 47 14 56 24 C64 33 64 49 60 67Z",
    "rose-petal--outer", 0, `rose-outer-${index}`
  );
  appendRosePetals(
    petals, 7,
    "M60 65 C46 60 42 46 47 36 C52 27 63 28 68 39 C73 49 68 59 60 65Z",
    "rose-petal--middle", 12, `rose-middle-${index}`
  );
  appendRosePetals(
    petals, 5,
    "M60 62 C51 58 50 49 55 42 C61 35 69 41 68 50 C67 56 64 60 60 62Z",
    "rose-petal--inner", 22, `rose-inner-${index}`
  );
  svg.appendChild(petals);
  svg.appendChild(svgElement("circle", { class: "rose-core", cx: "60", cy: "58", r: "8", style: `--rose-core:${rose.core}` }));
  svg.appendChild(svgElement("path", {
    class: "rose-spiral",
    d: "M60 60 C52 57 53 48 59 46 C67 44 71 52 67 57 C64 60 59 57 61 53"
  }));
  head.appendChild(svg);
  return head;
}

function makeStems() {
  stems.replaceChildren();
  rosePlan.forEach((rose, index) => {
    const x = rose.x * 6;
    const y = rose.y * 5 + 14;
    const endX = 300 + (x - 300) * .13;
    const midX = x + (endX - x) * .55;
    const stem = svgElement("path", {
      class: "bouquet-stem",
      d: `M${x} ${y} C${midX} ${y + 60} ${endX} 286 ${endX} 365`,
      pathLength: "1",
      style: `--stem-delay:${(rose.delay * .32).toFixed(2)}s;stroke:${index % 2 ? "#526e4d" : "#607b58"}`
    });
    stems.appendChild(stem);
  });
}

function makeFoliage() {
  foliage.replaceChildren();
  leafPlan.forEach((leaf, index) => {
    const group = svgElement("g", {
      class: "bouquet-leaf",
      transform: `translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.scale})`,
      style: `--leaf-delay:${(2.15 + index * .075).toFixed(2)}s`
    });
    group.appendChild(svgElement("path", {
      class: "bouquet-leaf-shape",
      d: "M0 0 C-15 -13 -34 -10 -38 3 C-25 16 -9 12 0 0Z",
      fill: "url(#leaf-green)"
    }));
    group.appendChild(svgElement("path", {
      class: "bouquet-leaf-vein",
      d: "M-35 3 Q-17 1 0 0"
    }));
    foliage.appendChild(group);
  });
}

function makeFloatingPetals() {
  petalsContainer.replaceChildren();
  for (let index = 0; index < 12; index += 1) {
    const petal = document.createElement("span");
    petal.className = "floating-petal";
    petal.style.setProperty("--left", `${(index * 37 + 8) % 100}%`);
    petal.style.setProperty("--size", `${5 + (index % 3) * 2}px`);
    petal.style.setProperty("--duration", `${8 + (index % 5) * 1.5}s`);
    petal.style.setProperty("--delay", `${(index * .8) % 7}s`);
    petal.style.setProperty("--drift", `${(index % 2 ? 1 : -1) * (22 + index % 4 * 8)}px`);
    petal.style.setProperty("--color", ["#a13b50", "#77283d", "#c45a66", "#b94c5c"][index % 4]);
    petalsContainer.appendChild(petal);
  }
}

function startBloom() {
  bloomTimers.forEach((timer) => window.clearTimeout(timer));
  bloomTimers = [];
  letter.classList.remove("letter--revealed");
  letter.classList.add("letter--waiting");
  letter.querySelectorAll(".letter-line").forEach((line, index) => {
    line.style.setProperty("--line-delay", `${.35 + index * .55}s`);
  });
  roseHeads.replaceChildren();
  rosePlan.forEach((rose, index) => roseHeads.appendChild(makeRose(rose, index)));
  makeStems();
  makeFoliage();
  makeFloatingPetals();

  bouquetScreen.classList.remove("bouquet-screen--revealing");
  void bouquetScreen.offsetWidth;
  bouquetScreen.classList.add("bouquet-screen--revealing");

  // Stagger the individual rose openings before revealing the note beneath the finished bouquet.
  const motionScale = reduceMotion.matches ? 0 : 1;
  rosePlan.forEach((rose, index) => {
    bloomTimers.push(window.setTimeout(() => {
      const head = roseHeads.children[index];
      head.classList.add("rose-head--appearing", "rose-head--open");
    }, rose.delay * 1000 * motionScale));
  });

  bloomTimers.push(window.setTimeout(() => {
    letter.classList.remove("letter--waiting");
    letter.classList.add("letter--revealed");
    status.textContent = "Your bouquet is ready. A little note is waiting below.";
    bloomTimers = [];
  }, reduceMotion.matches ? 0 : 5500));
}

function showBouquet() {
  welcome.hidden = true;
  bouquetScreen.hidden = false;
  startBloom();
  bouquetScreen.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
}

document.querySelector("#start-button").addEventListener("click", showBouquet);
document.querySelector("#again-button").addEventListener("click", () => {
  startBloom();
  bouquetScreen.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
  status.textContent = "Your bouquet is blooming again.";
});
