// Change BASE if your repo or branch has a different name.
var BASE = "https://raw.githubusercontent.com/nikokoren/pet-rock/main/rocks/";
// [age from, age to] in million years, for one named formation per type
var TYPES = {
  basalt: [6, 17],          // Columbia River Basalt, USA
  granite: [83, 85],        // Half Dome Granodiorite, Yosemite
  sandstone: [180, 200],    // Navajo Sandstone, Utah
  limestone: [201, 227],    // Dachstein Limestone, Austria
  gneiss: [3960, 4030]      // Acasta Gneiss, Canada
};
// [top of rock, right edge, right edge when rolled over], used to seat hats and plug
var ROCKS = {"basalt_1":[90,513,484],"basalt_2":[92,486,468],"basalt_3":[75,502,473],"basalt_4":[89,503,480],"granite_1":[85,491,464],"granite_2":[94,504,475],"granite_3":[86,482,478],"granite_4":[89,485,474],"sandstone_1":[87,488,505],"sandstone_2":[94,489,469],"sandstone_3":[89,475,479],"sandstone_4":[80,494,461],"limestone_1":[96,496,491],"limestone_2":[88,494,477],"limestone_3":[93,486,474],"limestone_4":[88,491,485],"gneiss_1":[86,491,496],"gneiss_2":[88,489,474],"gneiss_3":[89,485,463],"gneiss_4":[85,474,474]};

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

  var box = ROCKS[rock];
  return {
    mya: String(mya).replace(/\B(?=(\d{3})+$)/g, ","),
    days: days,
    day_word: days === 1 ? "day" : "days",
    egg: egg,
    title: title,
    usb: fields.usb_rock === "yes" ? "yes" : "no",
    img: BASE + rock + ".png",
    hat_y: box[0] - 86,
    plug_x: (egg === "rollover" ? box[2] : box[1]) - 507,
    trmnl_state: { adopted: adopted, mya: mya, rock: rock }
  };
}
