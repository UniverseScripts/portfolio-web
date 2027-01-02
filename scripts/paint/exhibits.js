// Furniture added to the rooms behind the other doors. All positions are in the same 636 × 780 room as the lift.
import { poly, random } from "../../tower/kit";
import { box, BRONZE, disc, GOLD, grad, halo, key, line, pipe, rect, soft, softly, star, STEEL, TAU } from "../../tower/pen";
import { marble, wood } from "./materials";

const brass = (o, x, y, w, h) =>
  grad(o, x, y, x + w, y + h, [0, "#653215"], [0.18, "#f0b459"], [0.32, "#fff0b7"], [0.6, "#bd7430"], [0.84, "#efb058"], [1, "#542711"]);
const shade = (o, x, y, w) => halo(o, x, y, w, "27,8,5", 0.8, 1, 0.14);
function oval(o, x, y, rx, ry, colour) {
  o.fillStyle = colour;
  o.beginPath();
  o.ellipse(x, y, rx, ry, 0, 0, TAU);
  o.fill();
}

function pin(o, x, y, r = 8) {
  disc(o, x, y + 2, r + 1, "#421d11");
  disc(o, x, y, r, brass(o, x - r, y - r, r * 2, r * 2));
  disc(o, x - r * 0.25, y - r * 0.36, r * 0.28, "#fff1ac");
}

/** A bench with a stepped marble edge, as high as the object requires. */
function plinth(o, y, width) {
  const x = 318 - width / 2;
  soft(o, x, y, width, 780 - y, 0.5, 34);
  marble(o, x + 19, y + 20, width - 38, 780 - y, y);
  marble(o, x, y, width, 23, width);
  rect(o, x, y, width, 3, "#fffae3");
  rect(o, x + 19, y + 23, width - 38, 12, grad(o, 0, y + 23, 0, y + 35, [0, "#44160fc2"], [1, "#55201100"]));
  if (780 - y > 66) {
    marble(o, x + 6, 762, width - 12, 18, 8);
    rect(o, x + 6, 762, width - 12, 2, "#fff9d4");
  }
  for (const side of [-1, 1]) {
    const a = 318 + side * (width / 2 - 50);
    for (let i = -1; i <= 1; i++)
      rect(o, a + i * 12, y + 32, 7, 722 - y, grad(o, a + i * 12, 0, a + i * 12 + 7, 0, [0, "#9a7451"], [1, "#fbf1d7"]));
  }
}

function symbolon(o) {
  // Two sliding jaws on a rack. Each half of the token is carried by one jaw.
  plinth(o, 630, 516);
  for (const x of [88, 548]) {
    box(o, x - 18, 543, 36, 87, 5, brass(o, x - 18, 0, 36, 0));
    pipe(o, x - 26, 626, x + 26, 626, 8, BRONZE);
    pin(o, x, 562);
  }
  for (const y of [559, 600]) {
    pipe(o, 47, y, 589, y, 14, STEEL);
    for (const x of [47, 589]) pin(o, x, y, 12);
  }
  shade(o, 318, 628, 254);
  for (const x of [243, 393]) {
    pipe(o, x, 684, 318, 718, 5, BRONZE);
    pin(o, x, 684);
  }
  pin(o, 318, 718, 18);
  star(o, 318, 717, 13);
}

function drum(o, x, y, w, h) {
  soft(o, x, y, w, h, 0.42, 23);
  marble(o, x, y, w, h, y, { c: "#e0c9a1", l: "#fff4d8", d: "#8b6753", across: true });
  for (let i = 0; i < 10; i++) {
    const a = x + (w * (i + 0.08)) / 10;
    const b = a + (w * 0.8) / 10;
    box(o, a, y + 6, b - a, h - 12, 4, grad(o, a, y, b, y, [0, "#36150060"], [0.4, "#55291622"], [1, "#fff9d399"]));
  }
  rect(o, x, y, w, 3, "#fffae7");
  rect(o, x, y + h - 4, w, 4, "#5a352598");
}

function masons(o) {
  // A block and tackle, an unfinished shaft and the marked joint the next drum must fit.
  pipe(o, 85, 0, 85, 780, 35, BRONZE);
  pipe(o, 551, 0, 551, 780, 35, BRONZE);
  pipe(o, 85, 150, 551, 150, 29, BRONZE);
  for (const x of [85, 551]) {
    pin(o, x, 150, 25);
    pin(o, x, 150, 10);
    pipe(o, x, 155, x, 550, 4, GOLD);
    drum(o, x - 79, 668, 158, 112);
    drum(o, x - 72, 574, 144, 94);
    oval(o, x, 574, 72, 13, "#f4deb5");
    oval(o, x, 573, 14, 4, "#785840");
  }
  for (const x of [211, 425]) {
    disc(o, x, 154, 32, "#492315");
    pin(o, x, 150, 29);
    disc(o, x, 150, 21, "#724523");
    pin(o, x, 150, 12);
  }
  plinth(o, 687, 362);
  drum(o, 177, 566, 282, 121);
  drum(o, 181, 444, 274, 122);
  for (const [x, y] of [[263, 566], [373, 566], [318, 444]]) {
    box(o, x - 22, y - (y === 444 ? 0 : 24), 44, y === 444 ? 24 : 48, 2, "#7b5631");
    line(o, [[x - 13, y + 3], [x, y + 16], [x + 13, y + 3]], 5, "#ffe6a6");
    if (y !== 444) line(o, [[x - 13, y - 3], [x, y - 16], [x + 13, y - 3]], 5, "#ffe6a6");
  }
  pipe(o, 318, 419, 318, 445, 23, BRONZE);
}

function jar(o) {
  plinth(o, 687, 404);
  shade(o, 318, 687, 185);
  const clay = grad(o, 137, 0, 495, 0, [0, "#2d1120"], [0.16, "#b84627"], [0.38, "#ffac59"], [0.63, "#d36135"], [1, "#381623"]);
  for (const side of [-1, 1]) {
    o.save();
    o.translate(318, 0);
    o.scale(side, 1);
    const handle = new Path2D("M89 331 C162 275 258 300 210 390 Q184 439 153 457");
    for (const [w, c] of [[38, "#210e13"], [29, "#9c3721"], [20, "#dc672a"], [6, "#ffbb6b"]]) {
      o.lineWidth = w;
      o.strokeStyle = c;
      o.stroke(handle);
    }
    o.restore();
  }
  const pot = new Path2D("M226 282 L226 317 C226 345 134 354 134 449 C134 564 218 628 236 664 L229 681 Q318 695 407 681 L400 664 C418 628 502 564 502 449 C502 354 410 345 410 317 L410 282 Z");
  o.save();
  o.beginPath();
  o.rect(0, 0, 636, 687);
  o.clip();
  softly(o, (p) => { p.stroke(pot); p.fill(pot); }, 0.44, 34);
  o.restore();
  o.save();
  o.clip(pot);
  rect(o, 130, 275, 380, 420, clay);
  const glaze = grad(o, 130, 0, 505, 0, [0, "#110c13"], [0.28, "#442834"], [0.48, "#2e1e26"], [1, "#100b12"]);
  for (const [y, h] of [[275, 45], [330, 7], [394, 22], [422, 5], [431, 122], [560, 4], [571, 18], [634, 5], [646, 44]])
    rect(o, 120, y, 404, h, glaze);
  line(o, key(115, 437, 10, 9), 5, "#f49a4f");
  line(o, key(115, 502, 10, 9), 5, "#f49a4f");
  for (let i = 0; i < 24; i++) {
    const x = 124 + i * 17;
    o.fillStyle = "#36202a";
    o.fill(poly([[x, 389], [x + 8, 347], [x + 15, 389]]));
    o.fill(poly([[x, 595], [x + 8, 625], [x + 15, 595]]));
  }
  disc(o, 318, 492, 81, "#1e1220");
  disc(o, 318, 492, 73, clay);
  disc(o, 318, 492, 65, "#251526");
  star(o, 318, 492, 55);
  halo(o, 220, 378, 104, "255,245,204", 0.33, 0.51, 0.9);
  o.restore();
  box(o, 199, 274, 238, 23, 8, clay);
  oval(o, 318, 277, 117, 16, "#ffe0a2");
  oval(o, 318, 277, 103, 12, "#190c14");
}

function library(o) {
  const r = random(33);
  soft(o, 59, 187, 518, 596, 0.6, 26);
  wood(o, 59, 187, 518, 593, 11);
  wood(o, 43, 177, 550, 24, 18);
  wood(o, 39, 168, 558, 10, 62);
  // End-on bundles of papyrus, one tied to the index on the desk below.
  for (let row = 0; row < 3; row++) {
    const y = 214 + row * 115;
    for (let col = 0; col < 4; col++) {
      const x = 73 + col * 126;
      box(o, x, y, 113, 103, 3, "#422111");
      rect(o, x, y, 113, 93, grad(o, 0, y, 0, y + 93, [0, "#150b0c"], [1, "#55331d"]));
      for (let j = 0; j < 5; j++) {
        const a = x + (j < 3 ? 21 + j * 35 : 39 + (j - 3) * 35);
        const b = y + (j < 3 ? 83 : 51) - r() * 3;
        disc(o, a, b, 18, "#5d311b");
        disc(o, a, b, 17, r() > 0.5 ? "#dfb170" : "#fcdf9b");
        const spiral = Array.from({ length: 42 }, (_, n) => {
          const t = n * 0.46, radius = n * 0.35;
          return [a + Math.cos(t) * radius, b + Math.sin(t) * radius];
        });
        line(o, spiral, 1.6, "#8c5626");
      }
      const chosen = row === 0 && col === 2;
      const a = x + 56;
      box(o, a - 22, y - 1, 44, 27, 2, chosen ? "#ffd844" : "#fff0c9");
      if (chosen) star(o, a, y + 12, 11, { mid: "#6c451d", light: "#95592a", dark: "#372015" });
      else rect(o, a - 13, y + 11, 26, 3, "#835332");
    }
  }
  wood(o, 20, 702, 596, 78, 310);
  wood(o, 9, 686, 618, 32, 20);
  soft(o, 104, 554, 428, 186, 0.75, 20);
  const paper = grad(o, 0, 551, 0, 738, [0, "#8d5e36"], [0.13, "#fff0be"], [0.85, "#ffedbc"], [1, "#bd884d"]);
  rect(o, 106, 552, 424, 184, paper);
  for (const y of [553, 735]) {
    pipe(o, 71, y, 565, y, 12, BRONZE);
    pipe(o, 96, y, 540, y, 27, ["#fff7d1", "#d7aa69", "#81502b"]);
  }
  for (let j = 0; j < 5; j++) {
    const y = 589 + 26 * j;
    if (j === 2) box(o, 135, y - 10, 268, 25, 3, "#f5bd36");
    disc(o, 156, y + 2, 4, "#693622");
    rect(o, 176, y, 138 + Math.round(r() * 75), 5, "#815533");
    if (j !== 2) rect(o, 433, y, 45, 5, "#815533");
    else star(o, 456, y + 2, 18, { mid: "#7c481c", dark: "#2f1609", light: "#c58736" });
  }
}

function winds(o) {
  // Three visible faces of the octagon. Bands of marble turn with them, the gnomon stands proud.
  const r = random(11);
  halo(o, 318, 321, 399, "255,251,182", 0.45);
  soft(o, 120, 318, 396, 454, 0.5, 40);
  for (const [x, w, light] of [[122, 114, 0.13], [236, 164, 0], [400, 114, 0.32]]) {
    for (let j = 0; j < 8; j++) {
      const y = 324 + j * 52;
      marble(o, x, y, w, 52, x + j);
      rect(o, x, y + 50, w, 2, "#956d4e");
      const joint = x + w * (0.3 + 0.45 * r());
      rect(o, joint, y, 1.5, 51, "#805f4250");
    }
    rect(o, x, 324, w, 416, `rgba(32,15,17,${light})`);
    rect(o, x, 324, 2, 416, "#fff2ca");
    const cx = x + w / 2;
    box(o, cx - w * 0.4, 350, w * 0.8, 76, 2, "#775739");
    box(o, cx - w * 0.4 + 2, 353, w * 0.8 - 4, 73, 2, "#352727");
    // Wind curls cut into the frieze.
    for (const k of [-1, 0, 1]) {
      const y = 394 + 15 * k;
      const a = cx + (k === 0 ? 0.22 : 0.09) * w;
      const curl = new Path2D(`M${cx - 0.31 * w} ${y}H${a}c17 0 17 -14 7 -14q-6 0 -6 6`);
      o.strokeStyle = "#ffc462";
      o.lineWidth = 4;
      o.stroke(curl);
    }
  }
  for (const [x, y, w, h] of [[102, 430, 432, 19], [95, 312, 446, 30], [95, 723, 446, 27], [74, 750, 488, 30]]) {
    marble(o, x, y, w, h, y);
    rect(o, x, y, w, 2, "#fff5db");
  }
  const roof = [86, 221, 415, 550];
  for (let i = 0; i < 3; i++) {
    o.fillStyle = ["#6d4326", "#c18441", "#45271d"][i];
    o.fill(poly([[roof[i], 312], [318, 202], [roof[i + 1], 312]]));
    for (let j = 0; j < 6; j++) pipe(o, 318, 209, roof[i] + j * (roof[i + 1] - roof[i]) / 6, 311, 3, BRONZE);
  }
  pipe(o, 84, 311, 552, 311, 8, BRONZE);
  pipe(o, 318, 142, 318, 211, 11, GOLD);
  pin(o, 318, 208, 13);
  // A sundial with incised hour lines.
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.29;
    const d = 72 + Math.cos(a) * 46;
    line(o, [[318, 481], [318 + Math.sin(a) * d, 481 + Math.cos(a) * d]], 2, "#674026");
  }
  line(o, [[318, 481], [369, 562]], 10, "#542f1b9c");
  pipe(o, 318, 481, 294, 508, 9, BRONZE);
  pin(o, 318, 481, 12);
  rect(o, 259, 624, 118, 99, "#462731");
  box(o, 242, 610, 152, 20, 2, "#6a4934");
  for (let j = 0; j < 2; j++) {
    wood(o, 264 + j * 55, 636, 53, 87, 6 + j);
    pin(o, 305 + 24 * j, 680, 5);
  }
}

function hearth(o) {
  // A recessed fire chamber with a voussoir arch and a bronze grate.
  const stone = grad(o, 30, 0, 606, 0, [0, "#513e38"], [0.42, "#e3aa68"], [1, "#623631"]);
  plinth(o, 680, 590);
  for (let i = 0; i < 3; i++) {
    const r = 264 - 25 * i;
    o.fillStyle = [stone, "#a46039", "#1c131e"][i];
    o.beginPath();
    o.arc(318, 368, r, Math.PI, TAU);
    o.lineTo(318 + r, 680);
    o.lineTo(318 - r, 680);
    o.fill();
  }
  for (let i = 0; i <= 16; i++) {
    o.save();
    o.translate(318, 368);
    o.rotate(-Math.PI / 2 + i * Math.PI / 16);
    const stoneBlock = poly([[-20, -224], [20, -224], [25, -282], [-25, -282]]);
    o.fillStyle = grad(o, 0, -282, 0, -224, [0, "#fff1cc"], [0.66, "#c5ac85"], [1, "#8b694d"]);
    o.fill(stoneBlock);
    line(o, [[-25, -282], [25, -282], [20, -224]], 2, "#fff3d2");
    if (i % 2 === 0) pin(o, 0, -252);
    o.restore();
  }
  for (const x of [65, 571]) {
    for (let j = 0; j < 5; j++) marble(o, x - 29, 389 + 57 * j, 58, 56, x + j);
    for (const y of [378, 667]) pipe(o, x - 42, y, x + 42, y, 24, BRONZE);
  }
  o.save();
  o.beginPath();
  o.arc(318, 368, 214, Math.PI, TAU);
  o.lineTo(532, 678);
  o.lineTo(104, 678);
  o.clip();
  const r = random(41);
  for (let j = 0; j < 14; j++)
    for (let x = 52 - 45 * (j % 2); x < 546; x += 91)
      box(o, x, 148 + j * 39, 88, 36, 3, r() > 0.5 ? "#30212a" : "#39252b");
  halo(o, 318, 508, 353, "245,80,6", 0.94);
  o.restore();
  shade(o, 318, 679, 264);
  for (const side of [-1, 1]) {
    pipe(o, 318 + side * 74, 582, 318 + side * 128, 674, 21, BRONZE);
    pipe(o, 318 + side * 100, 672, 318 + side * 154, 672, 13, BRONZE);
  }
  const bowl = new Path2D("M114 511Q147 617 318 632Q489 617 522 511Z");
  o.fillStyle = brass(o, 119, 0, 402, 0);
  o.fill(bowl);
  o.save();
  o.clip(bowl);
  rect(o, 110, 550, 420, 46, "#452328");
  line(o, key(108, 558, 12, 7), 4, "#f5ad54");
  o.restore();
  oval(o, 318, 510, 205, 22, "#fee6a2");
  oval(o, 318, 510, 197, 17, "#5a2013");
  for (let j = 0; j < 48; j++) {
    const x = (r() - 0.5) * 355;
    disc(o, 318 + x, 510 - 18 * r(), 7 + r() * 10, j % 3 ? "#812e13" : "#fe8620");
  }
}

function lamp(o) {
  // A clay oil lamp beside a slip tucked into a brass clip on the order board.
  soft(o, 292, 191, 256, 414, 0.46, 36);
  wood(o, 292, 189, 256, 421, 177);
  rect(o, 310, 209, 220, 376, "#47261a");
  soft(o, 324, 223, 194, 328, 0.9, 14);
  rect(o, 324, 223, 194, 328, grad(o, 324, 223, 519, 549, [0, "#fff5cc"], [1, "#d0a36b"]));
  box(o, 364, 187, 112, 52, 7, brass(o, 365, 0, 112, 0));
  pin(o, 420, 207);
  for (let i = 0; i < 4; i++) {
    const y = 291 + 56 * i;
    box(o, 346, y, 22, 22, 3, "#70432b");
    rect(o, 349, y + 3, 16, 16, "#ffeabb");
    rect(o, 384, y + 3, 80 + ((i * 19) % 29), 5, "#69361e");
    rect(o, 384, y + 15, 64 - 5 * i, 4, "#ad7946");
  }
  plinth(o, 692, 572);
  shade(o, 310, 693, 271);
  const handle = new Path2D("M455 567C619 530 621 419 556 417C512 415 499 463 527 475Q547 487 554 466");
  o.lineCap = "round";
  for (const [w, c] of [[36, "#552119"], [28, "#b65d29"], [17, "#e58539"], [4, "#ffd67a"]]) {
    o.lineWidth = w;
    o.strokeStyle = c;
    o.stroke(handle);
  }
  const vessel = new Path2D("M57 452C134 442 172 518 252 508Q368 458 474 520C541 561 498 645 403 670L410 687Q327 702 235 687L243 661C175 643 181 574 134 542C96 517 58 511 57 452Z");
  o.save();
  o.beginPath();
  o.rect(0, 0, 636, 692);
  o.clip();
  softly(o, (p) => { p.fill(vessel); p.stroke(vessel); }, 0.48, 23);
  o.restore();
  o.save();
  o.clip(vessel);
  rect(o, 47, 440, 481, 263, grad(o, 134, 429, 201, 705, [0, "#ffe39b"], [0.25, "#df7e32"], [0.56, "#a34621"], [1, "#361421"]));
  rect(o, 171, 555, 349, 70, "#301824");
  line(o, key(164, 566, 7, 11), 6, "#f5a748");
  rect(o, 132, 543, 395, 6, "#ffca71");
  halo(o, 230, 512, 130, "255,201,98", 0.5);
  o.restore();
  oval(o, 352, 510, 106, 27, "#ffc265");
  oval(o, 352, 509, 82, 20, "#4e2214");
  oval(o, 351, 515, 67, 11, "#b35b1d");
  oval(o, 90, 454, 34, 10, "#581f0b");
  pipe(o, 94, 459, 83, 431, 13, ["#eca94f", "#50241a", "#170e0d"]);
  disc(o, 83, 431, 7, "#ffa636");
}

function pomegranate(o) {
  // A section through a pomegranate. The arils sit in separate pockets of pale pith.
  plinth(o, 707, 536);
  const r = random(17);
  const fruit = new Path2D("M301 202L274 149L305 168L318 126L334 168L365 147L338 202C461 211 515 297 515 390Q513 579 318 593Q122 580 121 390C121 287 196 207 301 202Z");
  softly(o, (p) => { p.fill(fruit); p.stroke(fruit); }, 0.4, 32);
  o.fillStyle = brass(o, 136, 141, 380, 340);
  o.fill(fruit);
  for (const x of [177, 459]) {
    pipe(o, x, 510, x, 703, 14, BRONZE);
    pipe(o, x - 25, 701, x + 25, 701, 11, GOLD);
    pin(o, x, 522, 18);
  }
  disc(o, 318, 395, 188, "#842022");
  disc(o, 318, 395, 175, "#fdb276");
  disc(o, 318, 395, 166, "#ffdf99");
  for (let i = 0; i < 6; i++) {
    o.save();
    o.translate(318, 395);
    o.rotate(i * TAU / 6);
    o.fillStyle = "#7b1c25";
    o.fill(new Path2D("M-4 -28Q-60 -87 -68 -133Q-12 -168 67 -133Q61 -91 5 -28Z"));
    for (let j = 0; j < 4; j++)
      for (let k = 0; k <= j; k++) {
        const a = (k - j / 2) * (j > 1 ? 30 : 27) + r() * 3;
        const b = -48 - 27 * j + Math.abs(a) * 0.14 + r() * 4;
        o.save();
        o.translate(a, b);
        o.rotate((r() - 0.5) * 0.46);
        box(o, -14, -15, 28, 30, 10, grad(o, -11, -14, 8, 14, [0, "#ffbf84"], [0.24, "#ff5342"], [0.68, "#d01a30"], [1, "#671023"]));
        oval(o, -5, -8, 5, 2.7, "#fff1c5");
        o.restore();
      }
    o.restore();
  }
  pin(o, 318, 395, 28);
  star(o, 318, 395, 22);
  pipe(o, 299, 539, 245, 608, 23, BRONZE);
  pipe(o, 245, 606, 245, 621, 24, BRONZE);
  pipe(o, 224, 620, 266, 620, 9, GOLD);
  for (const x of [245, 391]) {
    shade(o, x, 706, 96);
    box(o, x - 38, 664, 76, 43, 7, brass(o, x - 38, 0, 76, 0));
    oval(o, x, 665, 40, 9, "#fee193");
    oval(o, x, 665, 35, 6, "#5b2c1c");
  }
  // The other cup stays covered.
  oval(o, 391, 659, 43, 10, "#e7a445");
  pin(o, 391, 652, 9);
}

export const furniture = {
  roomie: { lamp: 318, still: symbolon },
  vora: { lamp: 318, still: masons },
  "agentrisk-daas": { lamp: 318, still: jar },
  "local-rag-api": { lamp: 318, still: library },
  weatherise: { lamp: 0, still: winds },
  ignis: { lamp: 0, still: hearth },
  lantern: { lamp: 0, still: lamp },
  diola: { lamp: 0, still: pomegranate },
};
