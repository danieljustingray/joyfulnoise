// Joyful Noise — Simple streaming app
// Drop your MP3 files into ./songs/ and update the data if you rename them.

const DATA = [
  {
    artist: "NYCYPCD",
    albums: [
      {
        title: "Lord, Keep my heart",
        year: 2022,
        cover: "songs/lordkeepmyheart_nycypcd/cover.png",
        coverText: "Lord, keep my heart",
        songs: [
          { title: "01 The love of God and the grace of Christ", duration: "03:22", file: "songs/lordkeepmyheart_nycypcd/01.mp3" },
          { title: "02 Lord, keep my heart", duration: "05:29", file: "songs/lordkeepmyheart_nycypcd/02.mp3" },
          { title: "03 The Triune God, a Mystery", duration: "04:33", file: "songs/lordkeepmyheart_nycypcd/03.mp3" },

        ]
      },
      {
        title: "Higher Ground",
        year: 2009,
        cover: "songs/higherground_nycypcd/cover.png",
        coverText: "Higher Ground",
        songs: [
          { title: "01 Higher Ground (hymn 396)", duration: "03:13", file: "songs/higherground_nycypcd/01.mp3" },
          { title: "02 Nearer Each Day to Me", duration: "02:47", file: "songs/higherground_nycypcd/02.mp3" },
        ]
      }

    ]
  },
  {
    artist: "Living Stream Ministry",
    albums: [
      {
        title: "Lord, Your return",
        year: 2022,
        cover: "songs/lordyourreturn_lsm/cover.png",
        coverText: "Lord, Your return",
        songs: [
          { title: "01 Just to be in You", duration: "05:08", file: "songs/lordyourreturn_lsm/01.mp3" },
          { title: "02 Shepherd, Receive man", duration: "03:03", file: "songs/lordyourreturn_lsm/02.mp3" }
        ]
      }
    ]
  }
];

let state = {
  selectedArtistIndex: 0,
  selectedAlbumIndex: 0,
  queue: [],
  currentIndexInQueue: -1
};

// DOM refs
const artistsList = document.getElementById('artistsList');
const albumsGrid = document.getElementById('albumsGrid');
const albumsTitle = document.getElementById('albumsTitle');
const songsList = document.getElementById('songsList');
const songsTitle = document.getElementById('songsTitle');

const audio = document.getElementById('audio');
const btnPlay = document.getElementById('btnPlay');
const btnPrev = document.getElementById('btnPrev');
const btnNext = document.getElementById('btnNext');
const progress = document.getElementById('progress');
const curTime = document.getElementById('curTime');
const dur = document.getElementById('dur');
const volume = document.getElementById('volume');
const nowTitle = document.getElementById('nowTitle');
const nowAlbum = document.getElementById('nowAlbum');
const queueList = document.getElementById('queueList');
const search = document.getElementById('search');

// Render artists
function renderArtists() {
  artistsList.innerHTML = '';
  DATA.forEach((a, i) => {
    const li = document.createElement('li');
    li.textContent = a.artist;
    li.dataset.i = i;
    if (i === state.selectedArtistIndex) li.classList.add('active');
    li.addEventListener('click', () => {
      state.selectedArtistIndex = i;
      state.selectedAlbumIndex = 0;
      renderArtists();
      renderAlbums();
      renderSongs();
    });
    artistsList.appendChild(li);
  });
}

// Render albums for selected artist
function renderAlbums() {
  const artist = DATA[state.selectedArtistIndex];
  albumsTitle.textContent = `Albums — ${artist.artist}`;
  albumsGrid.innerHTML = '';
  artist.albums.forEach((alb, idx) => {
    const card = document.createElement('div');
    card.className = 'album-card';

    // Cover art (image if available, otherwise text)
    const art = document.createElement("div");
    art.className = "album-art";
    if (alb.cover) {
      const img = document.createElement("img");
      img.src = alb.cover;
      img.alt = alb.title;
      art.appendChild(img);
    } else {
      art.textContent = alb.coverText || alb.title.slice(0,2);
    }

    card.appendChild(art);

    const meta = document.createElement("div");
    meta.className = "meta";
    meta.innerHTML = `
      <div class="title">${alb.title}</div>
      <div class="meta small muted">${alb.year}</div>
    `;
    card.appendChild(meta);

    card.addEventListener('click', () => {
      state.selectedAlbumIndex = idx;
      renderAlbums();
      renderSongs();
    });
    if (idx === state.selectedAlbumIndex) {
      card.style.outline = `3px solid rgba(46,204,113,0.12)`;
    }
    albumsGrid.appendChild(card);
  });
}

// Render songs for selected album
function renderSongs(filterText = '') {
  const artist = DATA[state.selectedArtistIndex];
  const album = artist.albums[state.selectedAlbumIndex];
  songsTitle.textContent = `Songs — ${album.title}`;
  songsList.innerHTML = '';

  album.songs.forEach((s, i) => {
    const fullText = `${s.title} ${s.duration}`.toLowerCase();
    if (filterText && !fullText.includes(filterText.toLowerCase())) return;

    const row = document.createElement('div');
    row.className = 'song';
    row.innerHTML = `
      <div>
        <div class="title">${s.title}</div>
        <div class="meta small muted">${s.duration}</div>
      </div>
      <div>
        <button class="btn-add">＋</button>
      </div>
    `;
    // Play on click title
    row.querySelector('.title').addEventListener('click', () => {
      playSongDirect({ artist: artist.artist, album: album.title, song: s });
    });
    // Add to queue
    row.querySelector('.btn-add').addEventListener('click', () => {
      pushToQueue({ artist: artist.artist, album: album.title, song: s });
    });

    songsList.appendChild(row);
  });
}

// Play immediately
function playSongDirect(info) {
  const item = { artist: info.artist, album: info.album, song: info.song };
  // place at head of queue and play
  state.queue.splice(state.currentIndexInQueue + 1, 0, item);
  state.currentIndexInQueue++;
  startQueueAt(state.currentIndexInQueue);
  renderQueue();
}

// Queue helpers
function pushToQueue(item) {
  state.queue.push(item);
  if (state.currentIndexInQueue === -1) {
    // start playing if nothing playing
    state.currentIndexInQueue = 0;
    startQueueAt(0);
  }
  renderQueue();
}

function startQueueAt(index) {
  if (index < 0 || index >= state.queue.length) return;
  const entry = state.queue[index];
  audio.src = entry.song.file;
  audio.play().catch(() => {});
  nowTitle.textContent = `${entry.song.title} — ${entry.artist}`;
  nowAlbum.textContent = `${entry.album}`;
  state.currentIndexInQueue = index;
  btnPlay.textContent = '⏸';
  renderQueue();
}

// Queue UI
function renderQueue() {
  queueList.innerHTML = '';
  state.queue.forEach((q, i) => {
    const li = document.createElement('li');
    li.textContent = `${q.song.title} — ${q.artist}`;
    if (i === state.currentIndexInQueue) li.style.fontWeight = '700';
    queueList.appendChild(li);
  });
}

// Controls
btnPlay.addEventListener('click', () => {
  if (!audio.src) {
    // if no src, load first song from current album
    const artist = DATA[state.selectedArtistIndex];
    const album = artist.albums[state.selectedAlbumIndex];
    const first = album.songs[0];
    if (first) playSongDirect({ artist: artist.artist, album: album.title, song: first });
    return;
  }
  if (audio.paused) {
    audio.play();
    btnPlay.textContent = '⏸';
  } else {
    audio.pause();
    btnPlay.textContent = '▶️';
  }
});

btnPrev.addEventListener('click', () => {
  if (state.currentIndexInQueue > 0) {
    startQueueAt(state.currentIndexInQueue - 1);
  } else {
    // restart
    audio.currentTime = 0;
  }
});

btnNext.addEventListener('click', () => {
  if (state.currentIndexInQueue < state.queue.length - 1) {
    startQueueAt(state.currentIndexInQueue + 1);
  } else {
    audio.pause();
    audio.currentTime = 0;
    btnPlay.textContent = '▶️';
  }
});

audio.addEventListener('timeupdate', () => {
  if (!isNaN(audio.duration) && audio.duration > 0) {
    const pct = (audio.currentTime / audio.duration) * 100;
    progress.value = pct;
    curTime.textContent = formatTime(audio.currentTime);
    dur.textContent = formatTime(audio.duration);
  }
});

audio.addEventListener('ended', () => {
  // move to next in queue automatically
  if (state.currentIndexInQueue < state.queue.length - 1) {
    startQueueAt(state.currentIndexInQueue + 1);
  } else {
    btnPlay.textContent = '▶️';
  }
});

progress.addEventListener('input', (e) => {
  if (!isNaN(audio.duration) && audio.duration > 0) {
    const pct = e.target.value;
    audio.currentTime = (pct / 100) * audio.duration;
  }
});

volume.addEventListener('input', (e) => {
  audio.volume = e.target.value;
});

function formatTime(seconds){
  if (isNaN(seconds)) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

// Search
search.addEventListener('input', (e) => {
  const q = e.target.value.trim();
  if (!q) {
    renderAlbums();
    renderSongs();
    return;
  }
  // simple search across artist/album/song and show filtered album songs
  renderAlbums();
  renderSongs(q);
});

// Startup
function init(){
  renderArtists();
  renderAlbums();
  renderSongs();
  console.log("Joyful Noise app initialized. Drop your NYCYPCD mp3 files in ./songs/ and update DATA array if needed.");
}
init();
