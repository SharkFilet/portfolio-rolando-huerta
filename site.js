const source = "https://sharkfilet.github.io/rolando-huerta-portfolio/";
const catalog = [
  [
    ["Star Keep Title (8-Bit Overture)", "star-keep-title"],
    ["Skybound Academy Over Verdantis", "skybound-academy-over-verdantis"],
    ["Zo's Wobbly Hover Lesson", "zos-wobbly-hover-lesson"],
    ["Tali's Graceful Landing", "talis-graceful-landing"],
    ["Glyph Hall Reverie", "glyph-hall-reverie"],
    ["Null Skirmish! (Battle Theme)", "null-skirmish-battle"],
    ["The Vault Knows You", "the-vault-knows-you"],
    ["Path to the Arcanum", "path-to-the-arcanum"],
    ["Meditating Beneath the Orb", "meditating-beneath-the-orb"],
    ["Captain Kael's March", "captain-kaels-march"],
    ["A Melody in Static", "a-melody-in-static"],
    ["The Ark Buried Beneath", "the-ark-buried-beneath"],
    ["Last Night on Nyx", "last-night-on-nyx"],
    ["Battle of Baal (Boss Showdown)", "battle-of-baal-boss"],
    ["Fragments in the Golden Stream", "fragments-in-the-golden-stream"],
    ["Golden Age Dawns (Credits & Starlight)", "golden-age-dawns"],
    ["Orbital Horizon (Cosmic Modular Bonus Track)", "orbital-horizon-bonus"]
  ],
  [
    ["Caldran IV: Lower Plaza", "caldran-iv-lower-plaza"],
    ["Caldran Market District", "caldran-market-district"],
    ["Docking Spire (Sky Harbor)", "docking-spire-sky-harbor"],
    ["Residential Quarters (Dusk)", "residential-quarters-dusk"],
    ["Grand Assembly Library", "grand-assembly-library"],
    ["Observatory Terrace (Midnight)", "observatory-terrace-midnight"],
    ["Verdantis Upper Gardens", "verdantis-upper-gardens"],
    ["Meditation Pavilion", "meditation-pavilion"],
    ["Reflection Pools (Twilight)", "reflection-pools-twilight"],
    ["Skybridge Breeze", "skybridge-breeze"],
    ["Starlight Balcony Lullaby", "starlight-balcony-lullaby"],
    ["Living Projector Lounge", "living-projector-lounge"],
    ["Xolani's Path (Quiet Walk)", "xolanis-path-quiet-walk"],
    ["Southern Temple Courtyard", "southern-temple-courtyard"]
  ]
];

const tabs = [...document.querySelectorAll('[role="tab"]')];
const layout = matchMedia("(max-width: 650px)");
const setOrientation = () => tabs[0].parentElement.setAttribute("aria-orientation", layout.matches ? "horizontal" : "vertical");
layout.addEventListener("change", setOrientation);
setOrientation();

function selectProject(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute("aria-controls")).hidden = !active;
  }
}

for (const [index, tab] of tabs.entries()) {
  tab.addEventListener("click", () => selectProject(tab));
  tab.addEventListener("keydown", event => {
    const backward = layout.matches ? "ArrowLeft" : "ArrowUp";
    const forward = layout.matches ? "ArrowRight" : "ArrowDown";
    const moves = {
      [backward]: (index + tabs.length - 1) % tabs.length,
      [forward]: (index + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    };
    if (!Object.hasOwn(moves, event.key)) return;
    event.preventDefault();
    const nextTab = tabs[moves[event.key]];
    selectProject(nextTab);
    nextTab.focus();
  });
}

const tracks = catalog.flatMap((volume, index) => volume.map(([title, slug], trackIndex) => {
  const number = String(trackIndex + 1).padStart(2, "0");
  const folder = index === 0 ? "" : "vol2/";
  return { title, volume: index + 1, number, url: source + "assets/audio/" + folder + number + "-" + slug + ".m4a" };
}));

const audio = document.querySelector("#audio");
const play = document.querySelector("#play");
const seek = document.querySelector("#seek");
const clock = document.querySelector("#time");
const title = document.querySelector("#track-title");
const playerError = document.querySelector("#audio-error");
const dialog = document.querySelector("#tracks");
const trackList = document.querySelector("#track-list");
let current = 0;
let playRequest = 0;

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "–:––";
  return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

function updateProgress() {
  seek.disabled = !Number.isFinite(audio.duration) || audio.duration <= 0;
  seek.value = seek.disabled ? 0 : (audio.currentTime / audio.duration) * 100;
  clock.value = formatTime(audio.currentTime) + " / " + formatTime(audio.duration);
}

function showError() {
  playerError.textContent = "This track couldn’t play. Try another track or use its download link.";
  playerError.hidden = false;
}

async function startPlayback() {
  const request = ++playRequest;
  playerError.hidden = true;
  try {
    await audio.play();
  } catch (error) {
    if (request === playRequest && error.name !== "AbortError") showError();
  }
}

const trackButtons = tracks.map((track, index) => {
  const row = document.createElement("div");
  row.className = "track-row";
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = "V" + track.volume + " · " + track.number + "  " + track.title;
  button.addEventListener("click", () => queueTrack(index, true));
  const download = document.createElement("a");
  download.href = track.url;
  download.download = "";
  download.textContent = "↓";
  download.setAttribute("aria-label", "Download " + track.title);
  row.append(button, download);
  trackList.append(row);
  return button;
});

function queueTrack(index, shouldPlay) {
  current = (index + tracks.length) % tracks.length;
  const track = tracks[current];
  playRequest += 1;
  playerError.hidden = true;
  audio.src = track.url;
  title.textContent = "Vol. " + track.volume + " · " + track.title;
  trackButtons.forEach((button, position) => {
    if (position === current) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  });
  updateProgress();
  if (shouldPlay) startPlayback();
}

function updatePlayButton() {
  const isPlaying = !audio.paused && !audio.ended;
  play.textContent = isPlaying ? "Ⅱ" : "▶";
  play.setAttribute("aria-label", isPlaying ? "Pause soundtrack" : "Play soundtrack");
}

play.addEventListener("click", () => {
  if (audio.paused) {
    if (audio.error) audio.load();
    startPlayback();
  } else {
    playRequest += 1;
    audio.pause();
  }
});
document.querySelector("#previous").addEventListener("click", () => queueTrack(current - 1, !audio.paused));
document.querySelector("#next").addEventListener("click", () => queueTrack(current + 1, !audio.paused));
document.querySelector("#open-tracks").addEventListener("click", () => dialog.showModal());
seek.addEventListener("input", () => {
  if (!seek.disabled) audio.currentTime = (Number(seek.value) / 100) * audio.duration;
});
for (const event of ["durationchange", "timeupdate", "emptied"]) audio.addEventListener(event, updateProgress);
for (const event of ["play", "pause", "ended", "emptied", "error"]) audio.addEventListener(event, updatePlayButton);
audio.addEventListener("ended", () => queueTrack(current + 1, true));

const notes = document.querySelector("#liner-notes");
for (const [index, file] of ["star-keep-retro-ost-notes.txt", "star-keep-cities-idle-ost-notes.txt"].entries()) {
  const link = document.createElement("a");
  link.href = source + "assets/downloads/" + file;
  link.download = "";
  link.textContent = "Download Vol. " + (index + 1) + " liner notes";
  notes.append(link);
}

queueTrack(0, false);
