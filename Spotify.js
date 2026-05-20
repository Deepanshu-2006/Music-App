console.log("Let's get started");

let currentSongIndex = -1;
let songs = [];
let audio = new Audio();
let activeMobileTab = "home";
let currentArtistName = "";
let recentSearches = ["Diljit", "Karan", "Masoom"];
let likedSongs = new Set();
let quickActionSongIndex = -1;
let quickActionTouchTimer = null;
let nowPlayingTouchStart = null;
let showSearchPage = () => {};
let openArtistPage = () => {};
let playlists = [
  { id: "pl-liked", name: "Saved Favorites", songIndices: [] }
];
let activePlaylistId = "";
const fallbackSongs = [
  "songs/52 Bars - Karan Aujla.mp3",
  "songs/Admirin' You - Karan Aujla.mp3",
  "songs/Blue Eyes - Yo Yo Honey Singh.mp3",
  "songs/Born To Shine - Diljit Dosanjh.mp3",
  "songs/CASE - Diljit Dosanjh.mp3",
  "songs/CLASH - Diljit Dosanjh.mp3",
  "songs/For A Reason - Karan Aujla.mp3",
  "songs/Ghode 3 - Masoom Sharma.mp3",
  "songs/Goat - Diljit Dosanjh.mp3",
  "songs/Kabza - Babbu Maan.mp3",
  "songs/LAAL PARI - Yo Yo Honey Singh.mp3",
  "songs/Laembadgini - Diljit Dosanjh.mp3",
  "songs/Lalkaara - Diljit Dosanjh.mp3",
  "songs/MF GABHRU! - Karan Aujla.mp3",
  "songs/MILLIONAIRE - Yo Yo Honey Singh.mp3",
  "songs/Madam Ji - Masoom Sharma.mp3",
  "songs/Mehfil Mitran Di - Babbu Maan.mp3",
  "songs/Mitran Di Chhatri - Babbu Maan.mp3",
  "songs/Mitran Nu Shounk Hathiyaran Da - Babbu Maan.mp3",
  "songs/Parna - Masoom Sharma.mp3",
  "songs/Putt Jatt Da - Diljit Dosanjh.mp3",
  "songs/Raat Ke Shikari - Masoom Sharma.mp3",
  "songs/Ramayan Ka Saar - Masoom Sharma.mp3",
  "songs/Rangkaat - Masoom Sharma.mp3",
  "songs/SOFTLY - Karan Aujla.mp3",
  "songs/Saun Di Jhadi - Babbu Maan.mp3"
];
const artistDetails = {
  "Masoom Sharma": {
    image: "images/Masoom Sharma.jpeg",
    subtitle: "Rough-edged anthems, late-night energy, and songs built for the road.",
    theme: "linear-gradient(135deg, #7a3b18 0%, #23140d 55%, #050505 100%)",
    highlights: ["Village energy", "Road-trip loud", "Desi power"]
  },
  "Diljit Dosanjh": {
    image: "images/Diljit .jpg",
    subtitle: "Punjabi hooks, stadium-ready rhythm, and instantly recognizable swagger.",
    theme: "linear-gradient(135deg, #d58a1f 0%, #4f2b13 55%, #050505 100%)",
    highlights: ["Punjabi hits", "High energy", "Global icon"]
  },
  "Karan Aujla": {
    image: "images/karan-aujla.jpg",
    subtitle: "Sharp writing, moody production, and polished modern Punjabi pop.",
    theme: "linear-gradient(135deg, #406a36 0%, #182315 55%, #050505 100%)",
    highlights: ["Late-night loop", "Modern pop", "Smooth flex"]
  },
  "Yo Yo Honey Singh": {
    image: "images/Yo-Yo-Honey-Singh.jpg",
    subtitle: "Bluetooth-era chaos, throwback bangers, and party-first nostalgia.",
    theme: "linear-gradient(135deg, #977714 0%, #2d260d 55%, #050505 100%)",
    highlights: ["Throwback", "Party mode", "Bass heavy"]
  },
  "Babbu Maan": {
    image: "images/Babbu Maan.jpg",
    subtitle: "Classic attitude, timeless vocals, and songs that still hit hard.",
    theme: "linear-gradient(135deg, #7c3535 0%, #241111 55%, #050505 100%)",
    highlights: ["Classic Punjabi", "Timeless", "Soulful grit"]
  }
};

function getSongMeta(index) {
  if (index < 0 || index >= songs.length) {
    return { title: "", artist: "Unknown Artist", file: "" };
  }

  let songName = songs[index]
    .split("/")
    .pop()
    .replaceAll("%20", " ")
    .replace(".mp3", "");

  let parts = songName.split(" - ");
  return {
    title: parts.length > 1 ? parts[0] : songName,
    artist: parts.length > 1 ? parts[1] : "Unknown Artist",
    file: songs[index]
  };
}

function getArtistSongIndices(artistName) {
  let artist = artistName.toLowerCase();
  return songs
    .map((song, i) => ({ song, i }))
    .filter(({ song }) =>
      song.split("/").pop().replaceAll("%20", " ").replace(".mp3", "").toLowerCase().includes(artist)
    )
    .map(({ i }) => i);
}

function getArtistDetails(artistName) {
  return artistDetails[artistName] || {
    image: "svg/music.svg",
    subtitle: "Fresh picks and more songs from this artist.",
    theme: "linear-gradient(135deg, #1f4d35 0%, #0f1712 55%, #050505 100%)",
    highlights: ["Trending", "On repeat", "Fresh picks"]
  };
}

function getThemeForArtist(artistName) {
  return getArtistDetails(artistName).theme;
}

function isSongLiked(index) {
  return likedSongs.has(index);
}

function toggleLikeSong(index) {
  if (index < 0) return false;
  if (likedSongs.has(index)) {
    likedSongs.delete(index);
  } else {
    likedSongs.add(index);
  }
  updateLikeUI();
  return likedSongs.has(index);
}

function updateLikeUI() {
  const miniLikeBtn = document.getElementById("mini-like-btn");
  const npLikeBtn = document.getElementById("np-like-btn");
  const qaLikeBtn = document.getElementById("qa-like-btn");
  const liked = isSongLiked(currentSongIndex);

  if (miniLikeBtn) {
    miniLikeBtn.textContent = liked ? "♥" : "♡";
    miniLikeBtn.classList.toggle("liked", liked);
  }
  if (npLikeBtn) {
    npLikeBtn.textContent = liked ? "♥ Saved" : "♡ Save";
    npLikeBtn.classList.toggle("liked", liked);
  }
  if (qaLikeBtn && quickActionSongIndex !== -1) {
    const quickLiked = isSongLiked(quickActionSongIndex);
    qaLikeBtn.textContent = quickLiked ? "Remove from saved" : "Save track";
  }
  const likedPlaylist = playlists.find((playlist) => playlist.id === "pl-liked");
  if (likedPlaylist) {
    likedPlaylist.songIndices = Array.from(likedSongs);
  }
  renderPlaylists();
  buildMobileLibrary();
}

function buildLyricCopy(title, artist) {
  return {
    line: `${title} is landing in full ${artist} mode right now.`,
    subline: `Keep the groove going with more tracks, a quick save, or a swipe to the next song.`
  };
}

function addRecentSearch(query) {
  if (!query || !query.trim()) return;
  const normalized = query.trim();
  recentSearches = [normalized, ...recentSearches.filter((item) => item.toLowerCase() !== normalized.toLowerCase())].slice(0, 6);
  renderRecentSearchChips();
}

function renderRecentSearchChips() {
  const containers = [
    document.getElementById("recent-search-chips"),
    document.getElementById("search-summary-chips")
  ];

  containers.forEach((container) => {
    if (!container) return;
    container.innerHTML = "";
    recentSearches.forEach((term) => {
      const button = document.createElement("button");
      button.className = "search-chip";
      button.type = "button";
      button.textContent = term;
      button.addEventListener("click", () => {
        const searchInput = document.querySelector(".search input");
        searchInput.value = term;
        showSearchPage(term);
        if (window.innerWidth <= 768) {
          setMobileTab("search");
        }
      });
      container.appendChild(button);
    });
  });
}

// ── PLAYLIST CONTEXT (for artist-scoped prev/next) ──
// null = all songs, array of global indices = current context
let currentPlaylist = null;
let currentPlaylistPos = -1; // position within currentPlaylist

function setPlaylistContext(indices) {
  currentPlaylist = indices;
}

function clearPlaylistContext() {
  currentPlaylist = null;
  currentPlaylistPos = -1;
}

function navigatePlaylist(direction) {
  if (currentPlaylist && currentPlaylist.length > 0) {
    currentPlaylistPos = currentPlaylist.indexOf(currentSongIndex);
    currentPlaylistPos = (currentPlaylistPos + direction + currentPlaylist.length) % currentPlaylist.length;
    playSong(currentPlaylist[currentPlaylistPos]);
  } else {
    let newIndex = (currentSongIndex + direction + songs.length) % songs.length;
    playSong(newIndex);
  }
}

// ── RIPPLE HELPER ──
function addRipple(el, e) {
  let circle = document.createElement("div");
  circle.className = "ripple-circle";
  let rect = el.getBoundingClientRect();
  let x = (e.clientX || (e.touches && e.touches[0].clientX) || rect.left + rect.width / 2) - rect.left;
  let y = (e.clientY || (e.touches && e.touches[0].clientY) || rect.top + rect.height / 2) - rect.top;
  circle.style.left = x + "px";
  circle.style.top = y + "px";
  el.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
}

function setView(view) {
  const homeView = document.getElementById("home-view");
  const artistView = document.getElementById("artist-page");
  const searchView = document.getElementById("search-results-page");
  const libraryView = document.getElementById("mobile-library-view");

  if (homeView) homeView.style.display = view === "home" ? "block" : "none";
  if (artistView) artistView.style.display = view === "artist" ? "block" : "none";
  if (searchView) searchView.style.display = view === "search" ? "block" : "none";
  if (libraryView) libraryView.style.display = view === "library" ? "block" : "none";
}

function setMobileTab(tabName) {
  activeMobileTab = tabName;
  document.querySelectorAll(".mobile-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mobileTab === tabName);
  });

  if (tabName === "home") {
    setView("home");
  } else if (tabName === "search") {
    const searchInput = document.querySelector(".search input");
    const query = searchInput.value.trim();
    if (query) {
      showSearchPage(query);
    } else {
      setView("search");
      const title = document.getElementById("search-results-title");
      if (title) title.textContent = "Search";
      const list = document.getElementById("search-results-list");
      if (list) list.innerHTML = "";
      const summaryHeading = document.getElementById("search-summary-heading");
      const summaryCopy = document.getElementById("search-summary-copy");
      if (summaryHeading) summaryHeading.textContent = "Find a track";
      if (summaryCopy) summaryCopy.textContent = "Search by song title or artist and we’ll surface matching tracks here.";
    }
    searchInput.focus();
  } else if (tabName === "library") {
    buildMobileLibrary();
    setView("library");
  }
}

function buildMobileQuickGrid() {
  const grid = document.getElementById("mobile-quick-grid");
  if (!grid) return;
  grid.innerHTML = "";

  Object.keys(artistDetails).forEach((artistName) => {
    const card = document.createElement("button");
    card.className = "mobile-quick-card";
    card.type = "button";
    const artist = getArtistDetails(artistName);
    const firstSongIndex = getArtistSongIndices(artistName)[0];
    const firstSong = firstSongIndex !== undefined ? getSongMeta(firstSongIndex).title : "Open artist";
    card.innerHTML = `
      <img src="${artist.image}" alt="${artistName}">
      <span>${firstSong}</span>
      <small>${artistName}</small>
    `;
    card.addEventListener("click", () => openArtistPage(artistName));
    grid.appendChild(card);
  });
}

function buildMobileLibrary() {
  const libraryList = document.getElementById("mobile-library-list");
  if (!libraryList) return;
  libraryList.innerHTML = "";

  songs.slice(0, 10).forEach((song, index) => {
    const meta = getSongMeta(index);
    const row = document.createElement("button");
    row.type = "button";
    row.className = "mobile-library-row";
    row.innerHTML = `
      <div class="mobile-library-row-art"><img src="svg/music.svg" alt="music"></div>
      <div class="mobile-library-row-text">
        <strong>${meta.title}</strong>
        <span>${meta.artist}</span>
      </div>
      <button class="mobile-library-add-btn" type="button" data-song-index="${index}">+</button>
    `;
    row.addEventListener("click", () => playSong(index));
    attachLongPress(row, index);
    const addBtn = row.querySelector(".mobile-library-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addSongToPlaylistFlow(index);
      });
    }
    libraryList.appendChild(row);
  });
}

function getPlaylistById(playlistId) {
  return playlists.find((playlist) => playlist.id === playlistId);
}

function renderPlaylists() {
  const desktopList = document.getElementById("playlist-list");
  const mobileList = document.getElementById("mobile-playlist-list");
  const targets = [
    { el: desktopList, mode: "desktop" },
    { el: mobileList, mode: "mobile" }
  ];

  targets.forEach(({ el, mode }) => {
    if (!el) return;
    el.innerHTML = "";

    playlists.forEach((playlist) => {
      const item = document.createElement("button");
      item.type = "button";
      item.className = mode === "mobile" ? "mobile-playlist-card" : "playlist-item";
      item.innerHTML = `
        <strong>${playlist.name}</strong>
        <span>${playlist.songIndices.length} songs</span>
      `;
      item.addEventListener("click", () => openPlaylistView(playlist.id));
      el.appendChild(item);
    });
  });
}

function createPlaylist() {
  const name = window.prompt("Name your playlist");
  if (!name || !name.trim()) return;
  const trimmed = name.trim();
  const newPlaylist = {
    id: `pl-${Date.now()}`,
    name: trimmed,
    songIndices: currentSongIndex !== -1 ? [currentSongIndex] : []
  };
  playlists.push(newPlaylist);
  renderPlaylists();
  buildMobileLibrary();
}

function addSongToPlaylist(songIndex, playlistId) {
  const playlist = getPlaylistById(playlistId);
  if (!playlist || songIndex < 0) return;
  if (!playlist.songIndices.includes(songIndex)) {
    playlist.songIndices.push(songIndex);
  }
  renderPlaylists();
  buildMobileLibrary();
}

function addSongToPlaylistFlow(songIndex) {
  if (songIndex < 0) return;
  const customPlaylists = playlists.filter((playlist) => playlist.id !== "pl-liked");
  if (customPlaylists.length === 0) {
    createPlaylist();
    const latest = playlists[playlists.length - 1];
    if (latest) addSongToPlaylist(songIndex, latest.id);
    return;
  }

  const playlistNames = customPlaylists.map((playlist, idx) => `${idx + 1}. ${playlist.name}`).join("\n");
  const selected = window.prompt(`Add to which playlist?\n${playlistNames}`);
  if (!selected) return;

  const numericChoice = Number(selected);
  const chosenPlaylist = Number.isInteger(numericChoice) && numericChoice > 0
    ? customPlaylists[numericChoice - 1]
    : customPlaylists.find((playlist) => playlist.name.toLowerCase() === selected.trim().toLowerCase());

  if (chosenPlaylist) {
    addSongToPlaylist(songIndex, chosenPlaylist.id);
  }
}

function openPlaylistView(playlistId) {
  const playlist = getPlaylistById(playlistId);
  if (!playlist) return;
  activePlaylistId = playlistId;
  setView("library");
  const libraryHeader = document.querySelector(".mobile-library-header h1");
  const libraryCopy = document.querySelector(".mobile-library-header p:last-child");
  if (libraryHeader) libraryHeader.textContent = playlist.name;
  if (libraryCopy) libraryCopy.textContent = `${playlist.songIndices.length} songs ready to play.`;

  const libraryList = document.getElementById("mobile-library-list");
  if (!libraryList) return;
  libraryList.innerHTML = "";

  playlist.songIndices.forEach((songIndex) => {
    const meta = getSongMeta(songIndex);
    const row = document.createElement("button");
    row.type = "button";
    row.className = "mobile-library-row";
    row.innerHTML = `
      <div class="mobile-library-row-art"><img src="svg/music.svg" alt="music"></div>
      <div class="mobile-library-row-text">
        <strong>${meta.title}</strong>
        <span>${meta.artist}</span>
      </div>
      <button class="mobile-library-add-btn" type="button" data-song-index="${songIndex}">+</button>
    `;
    row.addEventListener("click", () => playSong(songIndex));
    attachLongPress(row, songIndex);
    const addBtn = row.querySelector(".mobile-library-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addSongToPlaylistFlow(songIndex);
      });
    }
    libraryList.appendChild(row);
  });
}

function openQuickActions(songIndex) {
  quickActionSongIndex = songIndex;
  const meta = getSongMeta(songIndex);
  const sheet = document.getElementById("quick-actions-sheet");
  document.getElementById("qa-title").textContent = meta.title;
  document.getElementById("qa-subtitle").textContent = meta.artist;
  sheet.classList.add("open");
  updateLikeUI();
}

function closeQuickActions() {
  document.getElementById("quick-actions-sheet").classList.remove("open");
  quickActionSongIndex = -1;
}

function attachLongPress(element, songIndex) {
  if (!element) return;
  const start = () => {
    if (window.innerWidth > 768) return;
    quickActionTouchTimer = window.setTimeout(() => {
      openQuickActions(songIndex);
    }, 450);
  };
  const cancel = () => {
    if (quickActionTouchTimer) {
      clearTimeout(quickActionTouchTimer);
      quickActionTouchTimer = null;
    }
  };

  element.addEventListener("touchstart", start, { passive: true });
  element.addEventListener("touchend", cancel);
  element.addEventListener("touchmove", cancel);
  element.addEventListener("touchcancel", cancel);
}

// ── FETCH SONGS ──
async function getsongs() {
  try {
    let res = await fetch("./songs.json");
    if (!res.ok) {
      throw new Error(`songs.json request failed with status ${res.status}`);
    }
    let data = await res.json();
    return data;
  } catch (error) {
    console.warn("Falling back to built-in song list.", error);
    return fallbackSongs;
  }
}

// ── FORMAT TIME ──
function formatTime(seconds) {
  let mins = Math.floor(seconds / 60);
  let secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
}

// ── PLAY SONG ──
function playSong(index) {
  currentSongIndex = index;
  audio.src = songs[currentSongIndex];
  audio.play();
  document.querySelector(".play-btn").src = "svg/pause.svg";

  let { title, artist } = getSongMeta(index);

  // ── Footer song info with animation ──
  const titleEl = document.querySelector(".footer-song-title");
  const artistEl = document.querySelector(".footer-song-artist");
  if (titleEl) {
    titleEl.textContent = title;
    titleEl.style.animation = "none";
    titleEl.offsetHeight;
    titleEl.style.animation = "slideUpFade 0.4s ease forwards";
  }
  if (artistEl) {
    artistEl.textContent = artist;
    artistEl.style.animation = "none";
    artistEl.offsetHeight;
    artistEl.style.animation = "slideUpFade 0.4s ease 0.12s forwards";
  }

  // Also update legacy .song-title / .song-artist if present
  const legacyTitle = document.querySelector(".song-title");
  const legacyArtist = document.querySelector(".song-artist");
  if (legacyTitle) { legacyTitle.textContent = title; legacyTitle.style.animation = "none"; legacyTitle.offsetHeight; legacyTitle.style.animation = "slideUpFade 0.4s ease forwards"; }
  if (legacyArtist) { legacyArtist.textContent = artist; legacyArtist.style.animation = "none"; legacyArtist.offsetHeight; legacyArtist.style.animation = "slideUpFade 0.4s ease 0.12s forwards"; }

  // ── Update all artist-song-row icons ──
  document.querySelectorAll(".artist-song-row").forEach((row, i) => {
    let rowPlay = row.querySelector(".row-play img");
    let rowIcon = row.querySelector(".row-icon");
    let rowNum = row.querySelector(".row-num");
    row.classList.remove("active-row");

    // restore icon
    if (rowIcon) rowIcon.innerHTML = `<img src="svg/music.svg" alt="">`;
    if (rowNum) rowNum.style.display = "";
    if (rowPlay) rowPlay.src = "svg/play.svg";
  });

  // Find matching row by song index stored on dataset
  document.querySelectorAll(".artist-song-row").forEach((row) => {
    if (parseInt(row.dataset.songIndex) === index) {
      row.classList.add("active-row");
      let rowIcon = row.querySelector(".row-icon");
      let rowNum = row.querySelector(".row-num");
      if (rowIcon) rowIcon.innerHTML = `
        <div class="equalizer">
          <span></span><span></span><span></span>
        </div>`;
      if (rowNum) rowNum.style.display = "none";
    }
  });

  // ── Update sidebar ──
  let sidebarBtns = document.querySelectorAll(".song-play-btn");
  let sidebarTexts = document.querySelectorAll(".play-text");
  sidebarBtns.forEach(btn => btn.src = "svg/play.svg");
  sidebarTexts.forEach(span => span.textContent = "Play Now");
  if (sidebarBtns[index]) sidebarBtns[index].src = "svg/pause.svg";
  if (sidebarTexts[index]) sidebarTexts[index].textContent = "Playing Now";

  document.querySelectorAll(".songsList li").forEach(li => li.classList.remove("active-song"));
  let sidebarLis = document.querySelectorAll(".songsList li");
  if (sidebarLis[index]) sidebarLis[index].classList.add("active-song");

  // ── Mobile Player Update ──
  const miniTitle = document.getElementById("mini-title");
  const miniArtist = document.getElementById("mini-artist");
  const miniPlayIcon = document.getElementById("mini-play-icon");
  const miniArt = document.getElementById("mini-art");
  const vinylArt = document.getElementById("vinyl-art");
  const artistTheme = getThemeForArtist(artist);
  const artistImage = getArtistDetails(artist).image;

  if (miniTitle) {
    miniTitle.textContent = title;
    miniTitle.style.animation = "none";
    miniTitle.offsetHeight;
    miniTitle.style.animation = "slideUpFade 0.4s ease forwards";
    miniTitle.style.opacity = "1";
  }
  if (miniArtist) {
    miniArtist.textContent = artist;
    miniArtist.style.animation = "none";
    miniArtist.offsetHeight;
    miniArtist.style.animation = "slideUpFade 0.4s ease 0.12s forwards";
    miniArtist.style.opacity = "1";
  }
  if (miniPlayIcon) miniPlayIcon.src = "svg/pause.svg";
  if (miniArt) {
    miniArt.innerHTML = `<img src="${artistImage}" alt="${artist}">`;
    miniArt.style.background = artistTheme;
  }
  if (vinylArt) {
    vinylArt.src = artistImage;
    vinylArt.alt = artist;
    vinylArt.style.filter = "none";
  }
  const mobilePlayer = document.getElementById("mobile-player");
  if (mobilePlayer) {
    mobilePlayer.style.background = `${artistTheme}`;
  }
  currentArtistName = artist;
  updateLikeUI();

  // Sync now-playing sheet if it exists
  if (window._updateNowPlayingSheet) window._updateNowPlayingSheet(title, artist);
}



// ── MAIN ──
async function main() {

  songs = await getsongs();
  console.log(songs);

  let songUL = document.querySelector(".songsList ul");
  if (!songUL) {
    console.error("Error: .songsList ul not found.");
    return;
  }

  // ── BUILD SONG LIST ──
  songs.forEach((song, index) => {
    let li = document.createElement("li");

    let songName = song
      .split("/")
      .pop()
      .replaceAll("%20", " ")
      .replace(".mp3", "");

    let parts = songName.split(" - ");
    let title = parts.length > 1 ? parts[0] : songName;
    let artist = parts.length > 1 ? parts[1] : "Unknown Artist";

    li.innerHTML = `
            <img src="svg/music.svg" alt="">
            <div class="info">
                <div>${title}</div>
                <div style="font-size:11px; color:#b3b3b3;">${artist}</div>
            </div>
            <div class="playnow">
                <button class="song-add-btn" type="button" data-song-index="${index}">+</button>
                <span class="play-text">Play Now</span>
                <img src="svg/play.svg" class="song-play-btn" alt="">
            </div>
        `;

    // Click on song item
    li.addEventListener("click", () => {
      if (currentSongIndex === index) {
        if (audio.paused) {
          audio.play();
          document.querySelectorAll(".song-play-btn")[index].src = "svg/pause.svg";
          document.querySelector(".play-btn").src = "svg/pause.svg";
          document.querySelectorAll(".play-text")[index].textContent = "Playing Now";
        } else {
          audio.pause();
          document.querySelectorAll(".song-play-btn")[index].src = "svg/play.svg";
          document.querySelector(".play-btn").src = "svg/play.svg";
          document.querySelectorAll(".play-text")[index].textContent = "Play Now";
        }
      } else {
        playSong(index);
      }
    });
    attachLongPress(li, index);
    const addBtn = li.querySelector(".song-add-btn");
    if (addBtn) {
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        addSongToPlaylistFlow(index);
      });
    }

    songUL.appendChild(li);
  });

  // ── SEARCH FILTER ──
  function isMobile() {
    return window.innerWidth <= 768;
  }

  showSearchPage = function(query) {
    const list = document.getElementById("search-results-list");
    const summaryHeading = document.getElementById("search-summary-heading");
    const summaryCopy = document.getElementById("search-summary-copy");

    if (!query.trim()) {
      document.getElementById("search-results-title").textContent = "Search";
      setView(isMobile() ? "search" : "home");
      if (list) list.innerHTML = "";
      if (summaryHeading) summaryHeading.textContent = "Find a track";
      if (summaryCopy) summaryCopy.textContent = "Search by song title or artist and we’ll surface matching tracks here.";
      return;
    }

    addRecentSearch(query);

    let matched = songs
      .map((song, i) => ({ song, i }))
      .filter(({ song }) =>
        song.split("/").pop().replaceAll("%20", " ").replace(".mp3", "").toLowerCase().includes(query.toLowerCase())
      );

    setView("search");
    document.querySelector(".right").scrollTo({ top: 0, behavior: "smooth" });

    document.getElementById("search-results-title").textContent =
      matched.length > 0 ? `Results for "${query}"` : `No results for "${query}"`;
    if (summaryHeading) summaryHeading.textContent = matched.length > 0 ? `${matched.length} match${matched.length === 1 ? "" : "es"}` : "No exact match";
    if (summaryCopy) summaryCopy.textContent = matched.length > 0
      ? `Showing the strongest results for "${query}". Tap a track to play it or long-press for more actions.`
      : `Try another song title or artist. Recent searches and quick chips are still available above.`;

    list.innerHTML = "";

    if (matched.length === 0) {
      list.innerHTML = `<p class="search-empty">No songs found 😕<br><span>Try a different name or artist</span></p>`;
      return;
    }

    matched.forEach(({ song, i }, rowIdx) => {
      let songName = song.split("/").pop().replaceAll("%20", " ").replace(".mp3", "");
      let parts = songName.split(" - ");
      let title = parts[0];
      let artist = parts.length > 1 ? parts[1] : "Unknown";

      let row = document.createElement("div");
      row.className = "artist-song-row";
      row.dataset.songIndex = i;
      if (i === currentSongIndex) row.classList.add("active-row");

      let isPlaying = i === currentSongIndex;
      row.innerHTML = `
        <div class="row-num" style="${isPlaying ? 'display:none' : ''}">${rowIdx + 1}</div>
        <div class="row-icon">${isPlaying ? '<div class="equalizer"><span></span><span></span><span></span></div>' : '<img src="svg/music.svg" alt="">'}</div>
        <div class="row-info">
          <div class="row-title">${title}</div>
          <div class="row-artist">${artist}</div>
        </div>
        <button class="row-add-btn" type="button" data-song-index="${i}">+</button>
        <div class="row-play"><img src="svg/play.svg" alt="play"></div>
      `;

      row.addEventListener("click", () => {
        if (currentSongIndex === i) {
          if (audio.paused) {
            audio.play();
            document.querySelector(".play-btn").src = "svg/pause.svg";
          } else {
            audio.pause();
            document.querySelector(".play-btn").src = "svg/play.svg";
          }
        } else {
          playSong(i);
        }
        document.querySelectorAll(".artist-song-row").forEach(r => r.classList.remove("active-row"));
        row.classList.add("active-row");
      });
      attachLongPress(row, i);
      const addBtn = row.querySelector(".row-add-btn");
      if (addBtn) {
        addBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          addSongToPlaylistFlow(i);
        });
      }

      list.appendChild(row);
    });
  };

  document.querySelector(".search input").addEventListener("input", (e) => {
    let query = e.target.value.toLowerCase();

    if (isMobile()) {
      // Mobile: show results in right panel
      showSearchPage(query);
    } else {
      // Desktop: filter sidebar as before
      let allLi = document.querySelectorAll(".songsList ul li");
      let anyVisible = false;

      allLi.forEach((li) => {
        let text = li.textContent.toLowerCase();
        if (text.includes(query)) {
          li.style.display = "flex";
          anyVisible = true;
        } else {
          li.style.display = "none";
        }
      });

      let noResult = document.querySelector(".no-result");
      if (!noResult) {
        noResult = document.createElement("p");
        noResult.classList.add("no-result");
        noResult.style.cssText = "color:#b3b3b3; font-size:13px; padding:12px 16px; font-family:Poppins,sans-serif;";
        document.querySelector(".songsList ul").after(noResult);
      }
      noResult.textContent = anyVisible ? "" : "No songs found 😕";
      noResult.style.display = anyVisible ? "none" : "block";
    }
  });

  // Clear search → go back to home
  document.querySelector(".search input").addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      e.target.value = "";
      if (isMobile()) {
        setMobileTab("home");
      }
    }
  });

  // Back from search results
  document.getElementById("search-back-btn").addEventListener("click", () => {
    document.querySelector(".search input").value = "";
    setMobileTab("home");
    document.querySelector(".right").scrollTo({ top: 0, behavior: "smooth" });
  });



  document.querySelector(".home button").addEventListener("click", () => {
    if (isMobile()) {
      setMobileTab("home");
    }
    document.querySelector(".right").scrollTo({ top: 0, behavior: "smooth" });
});

  // ── ARTIST PAGE ──
  const artistImages = {
    "masoom sharma": "images/Masoom Sharma.jpeg",
    "diljit dosanjh": "images/Diljit .jpg",
    "karan aujla": "images/karan-aujla.jpg",
    "yo yo honey singh": "images/Yo-Yo-Honey-Singh.jpg",
    "babbu maan": "images/Babbu Maan.jpg",
  };

  openArtistPage = function(artistName) {
    let artist = artistName.toLowerCase();
    let artistSongs = getArtistSongIndices(artistName).map((i) => ({ song: songs[i], i }));
    const artistInfo = getArtistDetails(artistName);
    currentArtistName = artistName;

    // ── Set playlist context for scoped prev/next ──
    setPlaylistContext(artistSongs.map(({ i }) => i));

    // Swap views
    setView("artist");
    document.querySelector(".right").scrollTo({ top: 0, behavior: "smooth" });

    // Set header
    document.getElementById("artist-page-name").textContent = artistName;
    document.getElementById("artist-page-img").src = artistImages[artist] || artistInfo.image || "svg/music.svg";
    document.getElementById("artist-page-subtitle").textContent = artistInfo.subtitle;
    document.querySelector(".artist-page-header").style.background = artistInfo.theme;
    document.getElementById("artist-like-btn").textContent = "Follow";
    document.getElementById("artist-like-btn").classList.remove("active");

    const highlightStrip = document.getElementById("artist-highlight-strip");
    if (highlightStrip) {
      highlightStrip.innerHTML = "";
      artistInfo.highlights.forEach((label) => {
        const pill = document.createElement("span");
        pill.className = "artist-highlight-pill";
        pill.textContent = label;
        highlightStrip.appendChild(pill);
      });
    }

    // Build song rows
    let list = document.getElementById("artist-songs-list");
    list.innerHTML = "";
    artistSongs.forEach(({ song, i }, rowIdx) => {
      let songName = song.split("/").pop().replaceAll("%20", " ").replace(".mp3", "");
      let parts = songName.split(" - ");
      let title = parts[0];
      let songArtist = parts.length > 1 ? parts[1] : artistName;

      let row = document.createElement("div");
      row.className = "artist-song-row";
      row.dataset.songIndex = i;
      if (i === currentSongIndex) row.classList.add("active-row");

      let isPlaying = i === currentSongIndex;
      row.innerHTML = `
        <div class="row-num" style="${isPlaying ? 'display:none' : ''}">${rowIdx + 1}</div>
        <div class="row-icon">${isPlaying ? '<div class="equalizer"><span></span><span></span><span></span></div>' : '<img src="svg/music.svg" alt="">'}</div>
        <div class="row-info">
          <div class="row-title">${title}</div>
          <div class="row-artist">${songArtist}</div>
        </div>
        <button class="row-add-btn" type="button" data-song-index="${i}">+</button>
        <div class="row-play"><img src="svg/play.svg" alt="play"></div>
      `;

      row.addEventListener("click", (e) => {
        addRipple(row, e);
        if (currentSongIndex === i) {
          if (audio.paused) {
            audio.play();
            document.querySelector(".play-btn").src = "svg/pause.svg";
          } else {
            audio.pause();
            document.querySelector(".play-btn").src = "svg/play.svg";
          }
        } else {
          playSong(i);
        }
      });
      attachLongPress(row, i);
      const addBtn = row.querySelector(".row-add-btn");
      if (addBtn) {
        addBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          addSongToPlaylistFlow(i);
        });
      }

      list.appendChild(row);
    });

    if (artistSongs.length === 0) {
      list.innerHTML = `<p style="color:#b3b3b3; padding:20px; font-family:Poppins,sans-serif;">No songs found for ${artistName}</p>`;
    }
  };

  // Back button → clear context, go home
  document.getElementById("back-btn").addEventListener("click", () => {
    clearPlaylistContext();
    setMobileTab("home");
    document.querySelector(".right").scrollTo({ top: 0, behavior: "smooth" });
  });


  // Artist card click → open artist page
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("click", () => {
      openArtistPage(card.dataset.artist);
    });
  });


  // ── CARD PLAY BUTTON → play first song of artist ──
  document.querySelectorAll(".card .play").forEach((playBtn) => {
    playBtn.addEventListener("click", (e) => {
      e.stopPropagation();

      let artist = playBtn.closest(".card").dataset.artist.toLowerCase();

      let firstMatchIndex = songs.findIndex((song) => {
        let songName = song.split("/").pop().replaceAll("%20", " ").replace(".mp3", "").toLowerCase();
        return songName.includes(artist);
      });

      if (firstMatchIndex !== -1) {
        playSong(firstMatchIndex);
      } else {
        console.warn("No songs found for:", artist);
      }
    });
  });

  // ── RESET LIBRARY on heading click ──
  document.querySelector(".library h3").addEventListener("click", () => {
    document.querySelectorAll(".songsList ul li").forEach(li => li.style.display = "flex");
    document.querySelector(".library h3").textContent = "Your Library";
    document.querySelectorAll(".card").forEach(c => c.classList.remove("active-card"));
    let noResult = document.querySelector(".no-result");
    if (noResult) noResult.style.display = "none";
    activePlaylistId = "";
    const libraryHeader = document.querySelector(".mobile-library-header h1");
    const libraryCopy = document.querySelector(".mobile-library-header p:last-child");
    if (libraryHeader) libraryHeader.textContent = "Your Library";
    if (libraryCopy) libraryCopy.textContent = "Recent plays, quick picks, and favorite artists in one place.";
    buildMobileLibrary();
  });

  // ── FOOTER CONTROLS (desktop) ──
  const playButton = document.querySelector(".play-btn");
  const prevButton = document.querySelector(".btn.previous");
  const forwardButton = document.querySelector(".btn.forward");

  function togglePlayPause() {
    if (currentSongIndex === -1) return;
    if (audio.paused) {
      audio.play();
      playButton.src = "svg/pause.svg";
      document.getElementById("mini-play-icon") && (document.getElementById("mini-play-icon").src = "svg/pause.svg");
      document.getElementById("np-play-icon") && (document.getElementById("np-play-icon").src = "svg/pause.svg");
      const miniArt = document.getElementById("mini-art");
      if (miniArt && currentArtistName) miniArt.innerHTML = `<img src="${getArtistDetails(currentArtistName).image}" alt="${currentArtistName}">`;
      document.getElementById("vinyl-disc") && document.getElementById("vinyl-disc").classList.add("spinning");
    } else {
      audio.pause();
      playButton.src = "svg/play.svg";
      document.getElementById("mini-play-icon") && (document.getElementById("mini-play-icon").src = "svg/play.svg");
      document.getElementById("np-play-icon") && (document.getElementById("np-play-icon").src = "svg/play.svg");
      const miniArt = document.getElementById("mini-art");
      if (miniArt && currentArtistName) miniArt.innerHTML = `<img src="${getArtistDetails(currentArtistName).image}" alt="${currentArtistName}">`;
      document.getElementById("vinyl-disc") && document.getElementById("vinyl-disc").classList.remove("spinning");
    }
  }

  playButton.onclick = togglePlayPause;
  prevButton.onclick = () => { if (currentSongIndex !== -1) navigatePlaylist(-1); };
  forwardButton.onclick = () => { if (currentSongIndex !== -1) navigatePlaylist(1); };

  // Auto play next (context-aware)
  audio.addEventListener("ended", () => navigatePlaylist(1));

  // ── SEEKBAR & TIME UPDATE ──
  audio.addEventListener("timeupdate", () => {
    let current = audio.currentTime;
    let total = audio.duration;
    if (!isNaN(total)) {
      // Desktop seekbar
      const seekSlider = document.querySelector(".seek-slider");
      if (seekSlider) {
        document.querySelector(".current-time").textContent = formatTime(current);
        document.querySelector(".total-time").textContent = formatTime(total);
        seekSlider.value = (current / total) * 100;
      }
      // Mini seekbar fill
      const fill = document.getElementById("mini-seekbar-fill");
      if (fill) fill.style.width = ((current / total) * 100) + "%";
      // Now playing seekbar
      const npSeek = document.getElementById("np-seek-slider");
      if (npSeek) npSeek.value = (current / total) * 100;
      const npCur = document.getElementById("np-current-time");
      const npTot = document.getElementById("np-total-time");
      if (npCur) npCur.textContent = formatTime(current);
      if (npTot) npTot.textContent = formatTime(total);
    }
  });

  document.querySelector(".seek-slider").addEventListener("input", (e) => {
    if (!isNaN(audio.duration)) audio.currentTime = (e.target.value / 100) * audio.duration;
  });

  document.querySelector(".volume-slider").addEventListener("input", (e) => {
    audio.volume = e.target.value;
  });

  // Responsive Sidebar Toggle
  document.querySelector(".hamburger").addEventListener("click", () => {
    document.querySelector(".left").classList.add("active");
  });

  document.querySelector(".close").addEventListener("click", () => {
    document.querySelector(".left").classList.remove("active");
  });

  // ── NOW PLAYING SHEET ──
  const artistBgColors = {
    "masoom sharma":    "linear-gradient(180deg, #2d1a0e 0%, #0a0a0a 100%)",
    "diljit dosanjh":   "linear-gradient(180deg, #0e1a2d 0%, #0a0a0a 100%)",
    "karan aujla":      "linear-gradient(180deg, #1a2d1a 0%, #0a0a0a 100%)",
    "yo yo honey singh":"linear-gradient(180deg, #2d2d0e 0%, #0a0a0a 100%)",
    "babbu maan":       "linear-gradient(180deg, #2d0e0e 0%, #0a0a0a 100%)",
  };

  function openNowPlayingSheet() {
    if (currentSongIndex === -1) return;
    const sheet = document.getElementById("now-playing-sheet");
    sheet.classList.remove("closing");
    sheet.classList.add("open");
    document.getElementById("vinyl-disc").classList.toggle("spinning", !audio.paused);
    const currentMeta = getSongMeta(currentSongIndex);
    window._updateNowPlayingSheet(currentMeta.title, currentMeta.artist);
  }

  function closeNowPlayingSheet() {
    const sheet = document.getElementById("now-playing-sheet");
    sheet.classList.add("closing");
    setTimeout(() => {
      sheet.classList.remove("open", "closing");
    }, 300);
  }

  // Update now-playing sheet when song changes (called from playSong via global)
  window._updateNowPlayingSheet = function(title, artist) {
    const npTitle = document.getElementById("np-title");
    const npArtist = document.getElementById("np-artist");
    const npBg = document.getElementById("now-playing-bg");
    const npPlayIcon = document.getElementById("np-play-icon");
    const vinylDisc = document.getElementById("vinyl-disc");
    const shelfTitle = document.getElementById("np-shelf-title");
    const shelfList = document.getElementById("np-artist-list");
    const openArtistBtn = document.getElementById("np-open-artist-btn");
    const lyricLine = document.getElementById("np-lyric-line");
    const lyricSubline = document.getElementById("np-lyric-subline");
    const theme = getThemeForArtist(artist);
    const lyricCopy = buildLyricCopy(title, artist);

    if (npTitle) {
      npTitle.style.animation = "none"; npTitle.offsetHeight;
      npTitle.textContent = title;
      npTitle.style.animation = "slideUpFade 0.4s ease forwards";
      npTitle.style.opacity = "1";
    }
    if (npArtist) {
      npArtist.style.animation = "none"; npArtist.offsetHeight;
      npArtist.textContent = artist;
      npArtist.style.animation = "slideUpFade 0.4s ease 0.1s forwards";
      npArtist.style.opacity = "1";
    }
    if (npBg) {
      npBg.style.background = artistBgColors[artist.toLowerCase()] || theme;
    }
    if (npPlayIcon) npPlayIcon.src = "svg/pause.svg";
    if (vinylDisc) vinylDisc.classList.add("spinning");
    if (lyricLine) lyricLine.textContent = lyricCopy.line;
    if (lyricSubline) lyricSubline.textContent = lyricCopy.subline;

    if (shelfTitle) {
      shelfTitle.textContent = `More by ${artist}`;
    }

    if (openArtistBtn) {
      openArtistBtn.onclick = () => {
        closeNowPlayingSheet();
        openArtistPage(artist);
      };
    }

    if (shelfList) {
      let artistSongIndices = getArtistSongIndices(artist);
      shelfList.innerHTML = "";

      artistSongIndices.forEach((songIndex, listIndex) => {
        let meta = getSongMeta(songIndex);
        let row = document.createElement("button");
        row.className = "np-artist-row";
        row.type = "button";
        if (songIndex === currentSongIndex) row.classList.add("active");

        row.innerHTML = `
          <span class="np-artist-row-num">${listIndex + 1}</span>
          <span class="np-artist-row-text">
            <span class="np-artist-row-title">${meta.title}</span>
            <span class="np-artist-row-subtitle">${meta.artist}</span>
          </span>
          <span class="np-artist-row-action">${songIndex === currentSongIndex ? "Playing" : "Play"}</span>
        `;

        row.addEventListener("click", () => {
          if (songIndex === currentSongIndex) {
            togglePlayPause();
          } else {
            setPlaylistContext(artistSongIndices);
            playSong(songIndex);
          }
        });
        attachLongPress(row, songIndex);

        shelfList.appendChild(row);
      });
    }

    updateLikeUI();
  };

  // Tap mini info → open sheet
  document.getElementById("mini-info-tap").addEventListener("click", openNowPlayingSheet);
  document.getElementById("mini-art").addEventListener("click", openNowPlayingSheet);
  document.getElementById("mobile-player-mini").addEventListener("click", openNowPlayingSheet);
  document.querySelector(".footer").addEventListener("click", openNowPlayingSheet);

  // Close sheet
  document.getElementById("sheet-close-btn").addEventListener("click", closeNowPlayingSheet);

  // Now Playing controls
  document.getElementById("np-play-btn").addEventListener("click", () => {
    togglePlayPause();
    const vinylDisc = document.getElementById("vinyl-disc");
    if (vinylDisc) vinylDisc.classList.toggle("spinning", !audio.paused);
  });

  document.getElementById("np-prev-btn").addEventListener("click", () => {
    if (currentSongIndex !== -1) navigatePlaylist(-1);
  });

  document.getElementById("np-next-btn").addEventListener("click", () => {
    if (currentSongIndex !== -1) navigatePlaylist(1);
  });

  document.getElementById("np-seek-slider").addEventListener("input", (e) => {
    if (!isNaN(audio.duration)) audio.currentTime = (e.target.value / 100) * audio.duration;
  });

  document.getElementById("np-volume-slider").addEventListener("input", (e) => {
    audio.volume = e.target.value;
    document.querySelector(".volume-slider").value = e.target.value;
  });

  // ── Mobile mini player controls ──
  const miniPlayBtn = document.getElementById("mini-play-btn");
  const miniPrevBtn = document.getElementById("mini-prev-btn");
  const miniNextBtn = document.getElementById("mini-next-btn");
  const miniLikeBtn = document.getElementById("mini-like-btn");
  const footerInteractiveEls = document.querySelectorAll(".footer .buttons img, .footer input, .footer .volume, .footer .controls");

  footerInteractiveEls.forEach((el) => {
    el.addEventListener("click", (e) => e.stopPropagation());
    el.addEventListener("input", (e) => e.stopPropagation());
  });

  [miniPlayBtn, miniPrevBtn, miniNextBtn, miniLikeBtn].forEach((btn) => {
    if (btn) btn.addEventListener("click", (e) => e.stopPropagation());
  });

  buildMobileQuickGrid();
  buildMobileLibrary();
  renderRecentSearchChips();
  renderPlaylists();
  setMobileTab("home");

  document.querySelector(".create button").addEventListener("click", createPlaylist);
  document.getElementById("create-playlist-btn").addEventListener("click", createPlaylist);
  document.getElementById("mobile-library-create-btn").addEventListener("click", createPlaylist);

  if (miniPlayBtn) miniPlayBtn.addEventListener("click", togglePlayPause);
  if (miniPrevBtn) miniPrevBtn.addEventListener("click", () => { if (currentSongIndex !== -1) navigatePlaylist(-1); });
  if (miniNextBtn) miniNextBtn.addEventListener("click", () => { if (currentSongIndex !== -1) navigatePlaylist(1); });
  if (miniLikeBtn) miniLikeBtn.addEventListener("click", () => toggleLikeSong(currentSongIndex));

  document.getElementById("np-like-btn").addEventListener("click", () => toggleLikeSong(currentSongIndex));
  document.getElementById("artist-shuffle-btn").addEventListener("click", () => {
    if (!currentArtistName) return;
    const artistSongs = getArtistSongIndices(currentArtistName);
    if (artistSongs.length > 0) {
      const randomIndex = artistSongs[Math.floor(Math.random() * artistSongs.length)];
      setPlaylistContext(artistSongs);
      playSong(randomIndex);
    }
  });
  document.getElementById("artist-like-btn").addEventListener("click", (e) => {
    e.currentTarget.classList.toggle("active");
    e.currentTarget.textContent = e.currentTarget.classList.contains("active") ? "Following" : "Follow";
  });

  document.querySelectorAll(".mobile-tab").forEach((tab) => {
    tab.addEventListener("click", () => setMobileTab(tab.dataset.mobileTab));
  });

  document.getElementById("quick-actions-backdrop").addEventListener("click", closeQuickActions);
  document.getElementById("qa-close-btn").addEventListener("click", closeQuickActions);
  document.getElementById("qa-play-btn").addEventListener("click", () => {
    if (quickActionSongIndex !== -1) playSong(quickActionSongIndex);
    closeQuickActions();
  });
  document.getElementById("qa-next-btn").addEventListener("click", () => {
    if (quickActionSongIndex !== -1) playSong(quickActionSongIndex);
    closeQuickActions();
  });
  document.getElementById("qa-artist-btn").addEventListener("click", () => {
    if (quickActionSongIndex !== -1) {
      const meta = getSongMeta(quickActionSongIndex);
      openArtistPage(meta.artist);
    }
    closeQuickActions();
  });
  document.getElementById("qa-playlist-btn").addEventListener("click", () => {
    addSongToPlaylistFlow(quickActionSongIndex);
    closeQuickActions();
  });
  document.getElementById("qa-like-btn").addEventListener("click", () => {
    toggleLikeSong(quickActionSongIndex);
    closeQuickActions();
  });

  const nowPlayingSheet = document.getElementById("now-playing-sheet");
  nowPlayingSheet.addEventListener("touchstart", (e) => {
    const touch = e.changedTouches[0];
    nowPlayingTouchStart = { x: touch.clientX, y: touch.clientY };
  }, { passive: true });
  nowPlayingSheet.addEventListener("touchend", (e) => {
    if (!nowPlayingTouchStart) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - nowPlayingTouchStart.x;
    const dy = touch.clientY - nowPlayingTouchStart.y;

    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) {
      navigatePlaylist(dx < 0 ? 1 : -1);
    } else if (dy > 90) {
      closeNowPlayingSheet();
    }
    nowPlayingTouchStart = null;
  }, { passive: true });
}


main();
