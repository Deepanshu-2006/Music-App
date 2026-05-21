console.log("Let's get started");

let currentSongIndex = -1;
let songs = [];
let audio = new Audio();
let activeMobileTab = "home";
let currentArtistName = "";
let recentSearches = [];
let likedSongs = new Set();
let lastPlayedSongs = [];
let quickActionSongIndex = -1;
let quickActionTouchTimer = null;
let nowPlayingTouchStart = null;
let showSearchPage = () => {};
let openArtistPage = () => {};
let playlists = [
  { id: "pl-liked", name: "Saved Favorites", songIndices: [] }
];
let activePlaylistId = "";
let totalSecondsPlayed = 0;
let artistPlayCounts = {};
let lastTimeUpdate = 0;
let currentView = "home";

// ── PERSISTENT STATE SAVE (works on mobile) ──
function saveState() {
  try {
    const state = {
      currentSongIndex,
      currentTime: audio ? audio.currentTime : 0,
      likedSongs: Array.from(likedSongs),
      playlists,
      recentSearches,
      currentPlaylist,
      currentPlaylistPos,
      lastPlayedSongs,
      currentView,
      currentArtistName,
      totalSecondsPlayed,
      artistPlayCounts
    };
    localStorage.setItem("spotifyState", JSON.stringify(state));
  } catch(e) {
    console.warn("Could not save state:", e);
  }
}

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
  saveState();
  return likedSongs.has(index);
}

function updateVibeProfileUI() {
  const profileDiv = document.querySelector(".mobile-vibe-profile");
  if (!profileDiv) return;
  const hours = Math.floor(totalSecondsPlayed / 3600);
  const minutes = Math.floor(totalSecondsPlayed / 60);
  
  const valEls = profileDiv.querySelectorAll(".stat-value");
  const labelEls = profileDiv.querySelectorAll(".stat-label");
  if (valEls.length >= 2) {
    if (hours >= 1) {
      valEls[0].textContent = hours;
      labelEls[0].textContent = "Hours";
    } else {
      valEls[0].textContent = minutes;
      labelEls[0].textContent = "Mins";
    }
    
    let percentile = "Top 10%";
    if (totalSecondsPlayed > 36000) percentile = "Top 1%";
    else if (totalSecondsPlayed > 18000) percentile = "Top 2%";
    else if (totalSecondsPlayed > 3600) percentile = "Top 5%";
    valEls[1].textContent = percentile;
  }
  
  let topArtist = "";
  let maxPlay = 0;
  for (const [artist, count] of Object.entries(artistPlayCounts)) {
    if (count > maxPlay) {
      maxPlay = count;
      topArtist = artist.toLowerCase();
    }
  }
  
  let genre = "Pop";
  if (topArtist) {
    if (topArtist.includes("diljit") || topArtist.includes("karan aujla") || topArtist.includes("babbu maan") || topArtist.includes("honey singh") || topArtist.includes("harrdy")) {
      genre = "Punjabi Pop";
    } else if (topArtist.includes("masoom sharma") || topArtist.includes("gulzaar")) {
      genre = "Haryanvi Pop";
    } else if (topArtist.includes("sidhu") || topArtist.includes("ap dhillon")) {
      genre = "Punjabi Hip-Hop";
    } else {
      genre = "Desi Pop";
    }
  }
  
  const genreEl = profileDiv.querySelector(".vibe-genre strong");
  if (genreEl) genreEl.textContent = genre;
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
        window._virtualSearchQuery = term;
        showSearchPage(term);
        if (window.innerWidth <= 768) {
          setMobileTab("search");
        }
      });
      container.appendChild(button);
    });

    if (recentSearches.length > 0) {
      const clearBtn = document.createElement("button");
      clearBtn.className = "search-chip clear-searches-btn";
      clearBtn.type = "button";
      clearBtn.textContent = "Clear All";
      clearBtn.style.background = "#e91429";
      clearBtn.style.color = "#fff";
      clearBtn.style.border = "none";
      clearBtn.addEventListener("click", () => {
        recentSearches = [];
        renderRecentSearchChips();
        saveState();
      });
      container.appendChild(clearBtn);
    }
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
  currentView = view;
}

function setMobileTab(tabName) {
  activeMobileTab = tabName;
  document.querySelectorAll(".mobile-tab").forEach((tab) => {
    tab.classList.toggle("active", tab.dataset.mobileTab === tabName);
  });

  if (tabName === "home") {
    setView("home");
  } else if (tabName === "search") {
    const query = (window._virtualSearchQuery || "").trim();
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
  } else if (tabName === "library") {
    buildMobileLibrary();
    setView("library");
  }
}

function buildMobileQuickGrid() {
  const grid = document.getElementById("mobile-quick-grid");
  if (!grid) return;
  grid.innerHTML = "";

  const validLastPlayed = lastPlayedSongs.filter(i => i >= 0 && i < songs.length);
  const songsToRender = validLastPlayed.length > 0 
    ? validLastPlayed 
    : [0, 1, 2, 3, 4].filter(i => i < songs.length);

  songsToRender.forEach((songIndex) => {
    const card = document.createElement("button");
    card.className = "mobile-quick-card";
    card.type = "button";
    
    const meta = getSongMeta(songIndex);
    const artist = getArtistDetails(meta.artist);
    const imgUrl = artist && artist.image && artist.image !== "svg/music.svg" ? artist.image : "svg/music.svg";
    
    card.innerHTML = `
      <img src="${imgUrl}" alt="${meta.artist}">
      <span>${meta.title}</span>
      <small>${meta.artist}</small>
    `;
    card.addEventListener("click", () => playSong(songIndex));
    grid.appendChild(card);
  });
}

function buildMobileLibrary(query = "") {
  const libraryList = document.getElementById("mobile-library-list");
  if (!libraryList) return;
  libraryList.innerHTML = "";

  const q = query.toLowerCase().trim();

  songs.forEach((song, index) => {
    const meta = getSongMeta(index);
    if (q) {
        if (!meta.title.toLowerCase().includes(q) && !meta.artist.toLowerCase().includes(q)) {
            return;
        }
    }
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

function showModal(title, contentHTML, onConfirm, onCancel, hideConfirmBtn = false) {
  const overlay = document.getElementById("custom-modal-overlay");
  if (!overlay) return;
  document.getElementById("custom-modal-title").textContent = title;
  document.getElementById("custom-modal-body").innerHTML = contentHTML;
  overlay.style.display = "flex";

  const confirmBtn = document.getElementById("custom-modal-confirm");
  const cancelBtn = document.getElementById("custom-modal-cancel");

  confirmBtn.style.display = hideConfirmBtn ? "none" : "block";

  const close = () => {
    overlay.style.display = "none";
    confirmBtn.onclick = null;
    cancelBtn.onclick = null;
  };

  cancelBtn.onclick = () => {
    close();
    if (onCancel) onCancel();
  };

  confirmBtn.onclick = () => {
    if (onConfirm) {
      const res = onConfirm();
      if (res !== false) close();
    } else {
      close();
    }
  };
  
  return close;
}

function createPlaylist(onSuccess = null) {
  const inputHTML = `<input type="text" id="playlist-name-input" class="custom-modal-input" placeholder="My Playlist #1" autocomplete="off">`;
  showModal("Name your playlist", inputHTML, () => {
    const inputEl = document.getElementById("playlist-name-input");
    const name = inputEl ? inputEl.value : "";
    if (!name || !name.trim()) return false;
    
    const trimmed = name.trim();
    const newId = `pl-${Date.now()}`;
    const newPlaylist = {
      id: newId,
      name: trimmed,
      songIndices: currentSongIndex !== -1 ? [currentSongIndex] : []
    };
    playlists.push(newPlaylist);
    renderPlaylists();
    saveState();
    
    if (onSuccess && typeof onSuccess === "function") {
      onSuccess(newId);
    }
  });
  
  setTimeout(() => {
    const inputEl = document.getElementById("playlist-name-input");
    if (inputEl) inputEl.focus();
  }, 100);
}

function addSongToPlaylist(songIndex, playlistId) {
  const playlist = getPlaylistById(playlistId);
  if (!playlist || songIndex < 0) return;
  if (!playlist.songIndices.includes(songIndex)) {
    playlist.songIndices.push(songIndex);
    saveState();
  }
  renderPlaylists();
  buildMobileLibrary();
}

function addSongToPlaylistFlow(songIndex) {
  if (songIndex < 0) return;
  const customPlaylists = playlists.filter((playlist) => playlist.id !== "pl-liked");
  if (customPlaylists.length === 0) {
    createPlaylist((newId) => addSongToPlaylist(songIndex, newId));
    return;
  }

  let html = `<div class="modal-playlist-list-scroll">`;
  customPlaylists.forEach(pl => {
    html += `<button class="modal-playlist-item" data-id="${pl.id}">${pl.name}</button>`;
  });
  html += `</div>`;

  const close = showModal("Add to playlist", html, null, null, true);
  
  const buttons = document.querySelectorAll(".modal-playlist-item");
  buttons.forEach(btn => {
    btn.onclick = (e) => {
      const plId = e.target.getAttribute("data-id");
      addSongToPlaylist(songIndex, plId);
      close();
    };
  });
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
function playSong(index, autoPlay = true, startOffset = 0) {
  currentSongIndex = index;
  if (index >= 0 && index < songs.length) {
    lastPlayedSongs = [index, ...lastPlayedSongs.filter(i => i !== index)].slice(0, 5);
    buildMobileQuickGrid();
  }
  audio.src = songs[currentSongIndex];
  saveState();
  
  if (startOffset > 0) {
    audio.addEventListener('loadedmetadata', function onLoaded() {
      audio.currentTime = startOffset;
      audio.removeEventListener('loadedmetadata', onLoaded);
    });
  }

  if (autoPlay) {
    let playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(() => {
        document.querySelector(".play-btn").src = "svg/play.svg";
        if (document.getElementById("mini-play-icon")) document.getElementById("mini-play-icon").src = "svg/play.svg";
        const vibeBars = document.getElementById("vibe-bars");
        if (vibeBars) vibeBars.classList.add("paused");
      });
    }
    document.querySelector(".play-btn").src = "svg/pause.svg";
    const vibeBars = document.getElementById("vibe-bars");
    if (vibeBars) vibeBars.classList.remove("paused");
  } else {
    document.querySelector(".play-btn").src = "svg/play.svg";
    const vibeBars = document.getElementById("vibe-bars");
    if (vibeBars) vibeBars.classList.add("paused");
  }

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
  if (sidebarBtns[index]) sidebarBtns[index].src = autoPlay ? "svg/pause.svg" : "svg/play.svg";
  if (sidebarTexts[index]) sidebarTexts[index].textContent = autoPlay ? "Playing Now" : "Play Now";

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
  if (miniPlayIcon) miniPlayIcon.src = autoPlay ? "svg/pause.svg" : "svg/play.svg";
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

  function updateGreeting() {
    const greetingEl = document.getElementById("nav-greeting-text");
    const homeGreetingEl = document.getElementById("home-greeting-text");
    
    const hour = new Date().getHours();
    let greeting = "Good evening";
    if (hour < 12) greeting = "Good morning";
    else if (hour < 17) greeting = "Good afternoon";
    
    if (greetingEl) greetingEl.textContent = greeting;
    if (homeGreetingEl) homeGreetingEl.textContent = greeting;
  }
  updateGreeting();

  audio.addEventListener("play", () => {
    const navEq = document.getElementById("nav-equalizer");
    if (navEq) navEq.style.opacity = "1";
  });
  audio.addEventListener("pause", () => {
    const navEq = document.getElementById("nav-equalizer");
    if (navEq) navEq.style.opacity = "0";
  });

  songs = await getsongs();
  console.log(songs);

  const savedState = localStorage.getItem("spotifyState");
  let startCurrentTime = 0;
  let startSongIndex = -1;
  let startView = "home";
  let startArtistName = "";
  let startNowPlayingOpen = false;

  if (savedState) {
    try {
      const state = JSON.parse(savedState);
      if (state.currentSongIndex !== undefined) startSongIndex = state.currentSongIndex;
      if (state.likedSongs !== undefined) likedSongs = new Set(state.likedSongs);
      if (state.playlists !== undefined) playlists = state.playlists;
      if (state.recentSearches !== undefined) recentSearches = state.recentSearches;
      if (state.currentPlaylist !== undefined) currentPlaylist = state.currentPlaylist;
      if (state.currentPlaylistPos !== undefined) currentPlaylistPos = state.currentPlaylistPos;
      if (state.currentTime !== undefined) startCurrentTime = state.currentTime;
      if (state.lastPlayedSongs !== undefined) lastPlayedSongs = state.lastPlayedSongs;
      if (state.currentView !== undefined) startView = state.currentView;
      if (state.currentArtistName !== undefined) startArtistName = state.currentArtistName;
      if (state.isNowPlayingSheetOpen !== undefined) startNowPlayingOpen = state.isNowPlayingSheetOpen;
      if (state.totalSecondsPlayed !== undefined) totalSecondsPlayed = state.totalSecondsPlayed;
      if (state.artistPlayCounts !== undefined) artistPlayCounts = state.artistPlayCounts;
    } catch (e) {
      console.error("Failed to parse saved state", e);
    }
  }

  updateVibeProfileUI();

  // Save on tab close/switch (works on desktop)
  window.addEventListener("beforeunload", saveState);
  // Save when app goes to background (works on mobile Chrome)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") saveState();
  });
  // Save when page is being unloaded on mobile
  window.addEventListener("pagehide", saveState);
  // Save audio position every 3 seconds while playing
  setInterval(saveState, 3000);
  // Also save whenever audio time updates (so position is always current)
  audio.addEventListener("timeupdate", () => {
    const now = Math.floor(audio.currentTime);
    if (now % 5 === 0 && now !== lastTimeUpdate) {
      lastTimeUpdate = now;
      saveState();
    }
  });
  // Save immediately so fresh state is persisted right away
  saveState();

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
        if (window._virtualSearchQuery && window._virtualSearchQuery.trim()) {
          addRecentSearch(window._virtualSearchQuery.trim());
        }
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

  // Setup search inputs
  document.querySelectorAll(".main-search-input").forEach(input => {
    input.addEventListener("input", (e) => {
      const query = e.target.value;
      window._virtualSearchQuery = query;
      
      // sync the other inputs
      document.querySelectorAll(".main-search-input").forEach(other => {
        if (other !== input) other.value = query;
      });

      showSearchPage(query);
    });

    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        const query = e.target.value.trim();
        if (query) {
          addRecentSearch(query);
          input.blur();
        }
      }
    });

    input.addEventListener("focus", () => {
      if (!isMobile()) {
        const query = input.value;
        if (query.trim() || currentView !== "search") {
          window._virtualSearchQuery = query;
          showSearchPage(query);
        }
      } else {
        setMobileTab("search");
      }
    });
  });

  // Back from search results
  document.getElementById("search-back-btn").addEventListener("click", () => {
    window._virtualSearchQuery = "";
    setMobileTab("home");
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
      const vibeBars = document.getElementById("vibe-bars");
      if (vibeBars) vibeBars.classList.remove("paused");
    } else {
      audio.pause();
      playButton.src = "svg/play.svg";
      document.getElementById("mini-play-icon") && (document.getElementById("mini-play-icon").src = "svg/play.svg");
      document.getElementById("np-play-icon") && (document.getElementById("np-play-icon").src = "svg/play.svg");
      const miniArt = document.getElementById("mini-art");
      if (miniArt && currentArtistName) miniArt.innerHTML = `<img src="${getArtistDetails(currentArtistName).image}" alt="${currentArtistName}">`;
      const vibeBars = document.getElementById("vibe-bars");
      if (vibeBars) vibeBars.classList.add("paused");
    }
  }

  playButton.onclick = togglePlayPause;
  prevButton.onclick = () => { if (currentSongIndex !== -1) navigatePlaylist(-1); };
  forwardButton.onclick = () => { if (currentSongIndex !== -1) navigatePlaylist(1); };

  // Auto play next (context-aware)
  audio.addEventListener("ended", () => navigatePlaylist(1));

  // ── SEEKBAR & TIME UPDATE ──
  let isDraggingSeek = false;
  const seekSliders = [
    document.querySelector(".seek-slider"),
    document.getElementById("np-seek-slider"),
    document.getElementById("mini-seek-slider")
  ];

  seekSliders.forEach(slider => {
    if (!slider) return;
    
    const updateSliderBg = (val) => {
      slider.style.background = `linear-gradient(to right, #1db954 ${val}%, rgba(255,255,255,0.15) ${val}%)`;
    };

    slider.addEventListener("input", (e) => {
      isDraggingSeek = true;
      const val = Number(e.target.value);
      updateSliderBg(val);
      if (!isNaN(audio.duration)) audio.currentTime = (val / 100) * audio.duration;
    });
    slider.addEventListener("change", (e) => {
      isDraggingSeek = false;
      const val = Number(e.target.value);
      updateSliderBg(val);
      if (!isNaN(audio.duration)) audio.currentTime = (val / 100) * audio.duration;
    });
  });

  audio.addEventListener("timeupdate", () => {
    let current = audio.currentTime;
    
    // Track stats
    if (current > 0 && lastTimeUpdate >= 0) {
      const delta = current - lastTimeUpdate;
      if (delta > 0 && delta < 2) { // filter out seeks
        totalSecondsPlayed += delta;
        if (currentSongIndex >= 0) {
          const meta = getSongMeta(currentSongIndex);
          if (meta && meta.artist) {
            artistPlayCounts[meta.artist] = (artistPlayCounts[meta.artist] || 0) + delta;
          }
        }
        // Update UI every ~5 seconds to not be too heavy
        if (Math.floor(totalSecondsPlayed) % 5 === 0) {
          updateVibeProfileUI();
        }
      }
    }
    lastTimeUpdate = current;

    let total = audio.duration;
    if (!isNaN(total)) {
      document.querySelector(".current-time").textContent = formatTime(current);
      document.querySelector(".total-time").textContent = formatTime(total);
      
      const npCur = document.getElementById("np-current-time");
      const npTot = document.getElementById("np-total-time");
      if (npCur) npCur.textContent = formatTime(current);
      if (npTot) npTot.textContent = formatTime(total);

      if (!isDraggingSeek) {
        let percent = (current / total) * 100;
        seekSliders.forEach(slider => {
          if (slider) {
            slider.value = percent;
            slider.style.background = `linear-gradient(to right, #1db954 ${percent}%, rgba(255,255,255,0.15) ${percent}%)`;
          }
        });
      }
    }
  });

  const volumeSlider = document.querySelector(".volume-slider");
  if (volumeSlider) {
    volumeSlider.addEventListener("input", (e) => {
      audio.volume = e.target.value;
      const val = e.target.value * 100;
      volumeSlider.style.background = `linear-gradient(to right, #1db954 ${val}%, rgba(255,255,255,0.15) ${val}%)`;
    });
  }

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
    if (npPlayIcon) npPlayIcon.src = audio.paused ? "svg/play.svg" : "svg/pause.svg";
    if (vinylDisc) vinylDisc.classList.toggle("spinning", !audio.paused);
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

  const mobileSearchInput = document.getElementById("mobile-library-search");
  if (mobileSearchInput) {
    mobileSearchInput.addEventListener("input", (e) => {
      buildMobileLibrary(e.target.value);
    });
  }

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
    if (e.target.tagName.toLowerCase() === 'input') return; // Ignore swipes on range inputs
    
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

  if (startSongIndex !== -1 && startSongIndex < songs.length) {
    playSong(startSongIndex, true, startCurrentTime);
  }

  // Restore UI state
  if (startView === "home") setMobileTab("home");
  else if (startView === "search") setMobileTab("search");
  else if (startView === "library") setMobileTab("library");
  else if (startView === "artist" && startArtistName) showArtistPage(startArtistName);

  if (startNowPlayingOpen) {
    openNowPlayingSheet();
  }
}


main();
