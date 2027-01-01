// TEST: put an egg name from EGGS here (for example "halloween"), or "eyes", to force it. Leave "" when live.
var TEST = "";
// Change BASE if your repo or branch has a different name.
var BASE = "https://raw.githubusercontent.com/nikokoren/pet_rock/main/rocks/";
// [age from, age to] in million years, for one named formation per type
var TYPES = {
  basalt: [6, 17],          // Columbia River Basalt, USA
  granite: [83, 85],        // Half Dome Granodiorite, Yosemite
  sandstone: [180, 200],    // Navajo Sandstone, Utah
  limestone: [201, 227],    // Dachstein Limestone, Austria
  gneiss: [3960, 4030]      // Acasta Gneiss, Canada
};
var ROCKS = ["basalt_1", "basalt_2", "basalt_3", "basalt_4", "granite_1", "granite_2", "granite_3", "granite_4", "sandstone_1", "sandstone_2", "sandstone_3", "sandstone_4", "limestone_1", "limestone_2", "limestone_3", "limestone_4", "gneiss_1", "gneiss_2", "gneiss_3", "gneiss_4"];
// [x, y] of the highest point of each rock, used to seat the hats
var HATS = {"basalt_1":[319,106],"basalt_2":[410,88],"basalt_3":[212,159],"basalt_4":[270,85],"granite_1":[282,108],"granite_2":[463,85],"granite_3":[304,165],"granite_4":[234,86],"sandstone_1":[294,105],"sandstone_2":[196,102],"sandstone_3":[308,172],"sandstone_4":[246,98],"limestone_1":[312,101],"limestone_2":[210,98],"limestone_3":[215,160],"limestone_4":[369,85],"gneiss_1":[307,89],"gneiss_2":[452,91],"gneiss_3":[282,157],"gneiss_4":[336,85]};
// [x, y] of the middle between the googly eyes
var EYES = {"basalt_1":[303,146],"basalt_2":[381,155],"basalt_3":[294,212],"basalt_4":[291,131],"granite_1":[288,149],"granite_2":[426,158],"granite_3":[300,206],"granite_4":[273,149],"sandstone_1":[300,149],"sandstone_2":[213,170],"sandstone_3":[300,218],"sandstone_4":[282,149],"limestone_1":[309,140],"limestone_2":[228,179],"limestone_3":[294,209],"limestone_4":[333,146],"gneiss_1":[303,134],"gneiss_2":[414,158],"gneiss_3":[294,206],"gneiss_4":[315,134]};
// [normal x, normal y, rolled x, rolled y] for the shared USB sprite
var USB_PLACEMENTS = {"basalt_1":[466,218,424,210],"basalt_2":[485,218,285,238],"basalt_3":[483,218,473,199],"basalt_4":[453,221,419,218],"granite_1":[457,218,431,217],"granite_2":[483,218,421,168],"granite_3":[480,218,456,181],"granite_4":[466,221,431,217],"sandstone_1":[454,218,421,217],"sandstone_2":[467,240,452,217],"sandstone_3":[482,218,473,175],"sandstone_4":[482,218,423,217],"limestone_1":[462,218,416,217],"limestone_2":[432,235,434,217],"limestone_3":[477,218,472,190],"limestone_4":[469,218,356,230],"gneiss_1":[473,218,436,214],"gneiss_2":[468,218,405,185],"gneiss_3":[482,218,462,204],"gneiss_4":[459,218,418,215]};

// Vertical translation after rotation, preserving the original contact height.
var ROLL_SHIFT = {"basalt_1":33,"basalt_2":14,"basalt_3":86,"basalt_4":12,"gneiss_1":16,"gneiss_2":17,"gneiss_3":84,"gneiss_4":12,"granite_1":35,"granite_2":12,"granite_3":92,"granite_4":13,"limestone_1":28,"limestone_2":25,"limestone_3":87,"limestone_4":12,"sandstone_1":32,"sandstone_2":28,"sandstone_3":98,"sandstone_4":25};

// [title, short title for narrow layouts]. "eyes" is not listed on purpose: it keeps the normal title.
var EGGS = {
  birthday: ["Happy adoption day", "Gotcha day"],
  april: ["Rock escaped", "Escaped"],
  santa: ["Merry Rockmas", "Rockmas"],
  newyear: ["Resolution: stay put", "Stay put"],
  halloween: ["Dressed as a boulder", "Boulder"],
  leap: ["Leaped. You missed it.", "Leaped"],
  rollover: ["Roll over. Good rock.", "Roll over"],
  week: ["Good rock", "Good rock"],
  answer: ["Stay. Very good.", "Stay."],
  moved: ["Did it move?", "Moved?"],
  charging: ["Charging: 0%", "0%"],            // USB rock only
  update: ["Update installed. No changes.", "No changes"] // USB rock only
};

function dayNumber(y, m, d) { return Math.floor(Date.UTC(y, m, d) / 86400000); }

// Eggs on known dates, most important first
function fixedEgg(day, adopted) {
  var days = day - adopted;
  if (days === 0) return "welcome";
  var now = new Date(day * 86400000), start = new Date(adopted * 86400000);
  var m = now.getUTCMonth() + 1, d = now.getUTCDate();
  var sm = start.getUTCMonth() + 1, sd = start.getUTCDate();
  var leapYear = new Date(Date.UTC(now.getUTCFullYear(), 1, 29)).getUTCMonth() === 1;
  if (sm === 2 && sd === 29 && !leapYear) sd = 28;
  if (m === sm && d === sd) return "birthday";
  if (m === 4 && d === 1) return "april";
  if (m === 12 && d >= 24 && d <= 26) return "santa";
  if (m === 1 && d === 1) return "newyear";
  if (m === 10 && d === 31) return "halloween";
  if (m === 2 && d === 29) return "leap";
  if (days > 0 && days % 100 === 0) return "rollover";
  if (days === 7) return "week";
  if (days === 42) return "answer";
  return "";
}

// Surprise days look random but are the same on every refresh, and differ per rock
function surpriseEgg(day, adopted, seed, usb) {
  var now = new Date(day * 86400000), y = now.getUTCFullYear(), m = now.getUTCMonth();
  var taken = {};
  function place(name, from, to) {
    var s = seed + name + from, h = 2166136261;
    for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619) >>> 0;
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    h = (h ^ (h >>> 13)) >>> 0;
    var len = to - from, k = h % len;
    while (taken[from + k] || fixedEgg(from + k, adopted)) k = (k + 1) % len;
    taken[from + k] = name;
  }
  place("moved", dayNumber(y, 0, 1), dayNumber(y + 1, 0, 1));
  place("eyes", dayNumber(y, 0, 1), dayNumber(y + 1, 0, 1));
  if (usb) {
    place("update", dayNumber(y, 0, 1), dayNumber(y, 6, 1));
    place("update", dayNumber(y, 6, 1), dayNumber(y + 1, 0, 1));
    place("charging", dayNumber(y, m, 1), dayNumber(y, m + 1, 1));
  }
  return taken[day] || "";
}

function run(input) {
  var t = input.trmnl || {};
  var offset = (t.user && t.user.utc_offset) || 0;
  var now = new Date(Date.now() + offset * 1000);
  var today = Math.floor(now.getTime() / 86400000);
  var saved = t.state || {};
  var adopted = typeof saved.adopted === "number" ? saved.adopted : today;
  var rock = saved.rock;
  var mya = saved.mya;
  if (ROCKS.indexOf(rock) < 0) {
    var names = ROCKS;
    rock = names[Math.floor(Math.random() * names.length)];
    var range = TYPES[rock.split("_")[0]];
    mya = range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
  }
  var type = rock.split("_")[0];
  var fields = (t.plugin_settings && t.plugin_settings.custom_fields_values) || {};

  var days = Math.max(0, today - adopted);
  var plain = "Pet " + type.charAt(0).toUpperCase() + type.slice(1);
  // Accept both new booleans and legacy select values during migration.
  var usbEnabled = fields.usb_rock === true || fields.usb_rock === "true" || fields.usb_rock === "yes";

  var egg = TEST || fixedEgg(today, adopted) ||
    surpriseEgg(today, adopted, rock + "|" + mya + "|" + adopted + "|", usbEnabled);
  var words = EGGS[egg] || [plain, "Rock"];

  // Where the rock and the plug sit
  var plug = USB_PLACEMENTS[rock], px = plug[0], py = plug[1], pose = "";
  if (egg === "rollover") {
    px = plug[2]; py = plug[3] + ROLL_SHIFT[rock];
    pose = "translate(0 " + ROLL_SHIFT[rock] + ") rotate(180 300 205)";
  } else if (egg === "halloween") { // 30% bigger, still standing on the same ground line
    px = Math.round(300 + (px - 300) * 1.3); py = Math.round(337 + (py + 17 - 337) * 1.3 - 17);
    pose = "translate(-90 -101) scale(1.3)";
  } else if (egg === "moved") {
    px -= 40; pose = "translate(-40 0)";
  }

  return {
    mya: String(mya).replace(/\B(?=(\d{3})+$)/g, ","),
    days: days,
    day_word: days === 1 ? "day" : "days",
    egg: egg,
    title: words[0],
    short_title: words[1],
    usb: usbEnabled ? "yes" : "no",
    img: BASE + rock + ".png",
    hat_x: HATS[rock][0],
    hat_y: HATS[rock][1],
    eye_x: EYES[rock][0],
    eye_y: EYES[rock][1],
    base: BASE,
    hello: "Congrats! Your household just gained a " + plain.slice(4) + ".",
    usb_img: BASE + "usb-cable.png",
    plug_x: px,
    plug_y: py,
    pose: pose,
    trmnl_state: { adopted: adopted, mya: mya, rock: rock }
  };
}
