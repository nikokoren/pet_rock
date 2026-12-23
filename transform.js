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
// [top, right edge, rolled right edge] measured from the new PNGs
var ROCKS = {"basalt_1":[106,478,431],"basalt_2":[120,497,326],"basalt_3":[164,495,467],"basalt_4":[86,461,432],"granite_1":[108,469,444],"granite_2":[152,495,325],"granite_3":[165,492,413],"granite_4":[97,475,444],"sandstone_1":[105,466,434],"sandstone_2":[136,444,465],"sandstone_3":[172,494,311],"sandstone_4":[103,494,436],"limestone_1":[101,474,429],"limestone_2":[126,417,447],"limestone_3":[169,489,449],"limestone_4":[94,481,381],"gneiss_1":[89,485,447],"gneiss_2":[141,480,342],"gneiss_3":[159,494,463],"gneiss_4":[85,471,430]};
// [normal x, normal y, rolled x, rolled y] for the shared USB sprite
var USB_PLACEMENTS = {"basalt_1":[466,218,424,210],"basalt_2":[485,218,285,238],"basalt_3":[483,218,473,199],"basalt_4":[453,221,419,218],"granite_1":[457,218,431,217],"granite_2":[483,218,421,168],"granite_3":[480,218,456,181],"granite_4":[466,221,431,217],"sandstone_1":[454,218,421,217],"sandstone_2":[467,240,452,217],"sandstone_3":[482,218,473,175],"sandstone_4":[482,218,423,217],"limestone_1":[462,218,416,217],"limestone_2":[432,235,434,217],"limestone_3":[477,218,472,190],"limestone_4":[469,218,356,230],"gneiss_1":[473,218,436,214],"gneiss_2":[468,218,405,185],"gneiss_3":[482,218,462,204],"gneiss_4":[459,218,418,215]};

// Vertical translation after rotation, preserving the original contact height.
var ROLL_SHIFT = {"basalt_1":33,"basalt_2":14,"basalt_3":86,"basalt_4":12,"gneiss_1":16,"gneiss_2":17,"gneiss_3":84,"gneiss_4":12,"granite_1":35,"granite_2":12,"granite_3":92,"granite_4":13,"limestone_1":28,"limestone_2":25,"limestone_3":87,"limestone_4":12,"sandstone_1":32,"sandstone_2":28,"sandstone_3":98,"sandstone_4":25};

function run(input) {
  var t = input.trmnl || {};
  var offset = (t.user && t.user.utc_offset) || 0;
  var now = new Date(Date.now() + offset * 1000);
  var today = Math.floor(now.getTime() / 86400000);
  var saved = t.state || {};
  var adopted = typeof saved.adopted === "number" ? saved.adopted : today;
  var rock = saved.rock;
  var mya = saved.mya;
  if (!ROCKS[rock]) {
    var names = Object.keys(ROCKS);
    rock = names[Math.floor(Math.random() * names.length)];
    var range = TYPES[rock.split("_")[0]];
    mya = range[0] + Math.floor(Math.random() * (range[1] - range[0] + 1));
  }
  var type = rock.split("_")[0];
  var fields = (t.plugin_settings && t.plugin_settings.custom_fields_values) || {};

  var days = Math.max(0, today - adopted);
  var month = now.getUTCMonth() + 1;
  var date = now.getUTCDate();
  var start = new Date(adopted * 86400000);
  var sm = start.getUTCMonth() + 1;
  var sd = start.getUTCDate();
  var leap = new Date(Date.UTC(now.getUTCFullYear(), 1, 29)).getUTCMonth() === 1;
  if (sm === 2 && sd === 29 && !leap) sd = 28;

  var plain = "Pet " + type.charAt(0).toUpperCase() + type.slice(1);
  var egg = "", title = plain;
  if (days === 0) title = "Welcome home";
  else if (month === sm && date === sd) { egg = "birthday"; title = "Happy adoption day"; }
  else if (month === 4 && date === 1) { egg = "april"; title = "Rock escaped"; }
  else if (month === 12 && date >= 24 && date <= 26) { egg = "santa"; title = "Merry Rockmas"; }
  else if (days % 100 === 0) { egg = "rollover"; title = "Roll over. Good rock."; }
  else if (days === 7) title = "Good rock";
  else if (days === 42) title = "Stay. Very good.";

  // Compact titles for narrow title bars; keep full titles on wider layouts.
  var shortTitles = {
    "Welcome home": "Welcome",
    "Happy adoption day": "Gotcha day",
    "Rock escaped": "Escaped",
    "Merry Rockmas": "Rockmas",
    "Roll over. Good rock.": "Roll over",
    "Stay. Very good.": "Stay."
  };
  // Accept both new booleans and legacy select values during migration.
  var usbEnabled = fields.usb_rock === true || fields.usb_rock === "true" || fields.usb_rock === "yes";

  var box = ROCKS[rock];
  var plug = USB_PLACEMENTS[rock];
  var rolled = egg === "rollover";
  return {
    mya: String(mya).replace(/\B(?=(\d{3})+$)/g, ","),
    days: days,
    day_word: days === 1 ? "day" : "days",
    egg: egg,
    title: title,
    short_title: title === plain ? "Rock" : (shortTitles[title] || title),
    usb: usbEnabled ? "yes" : "no",
    img: BASE + rock + ".png",
    hat_y: box[0] - 86,
    usb_img: BASE + "usb-cable.png",
    plug_x: rolled ? plug[2] : plug[0],
    plug_y: rolled ? plug[3] + ROLL_SHIFT[rock] : plug[1],
    roll_y: rolled ? ROLL_SHIFT[rock] : 0,
    trmnl_state: { adopted: adopted, mya: mya, rock: rock }
  };
}
