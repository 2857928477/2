const musicContainer = document.querySelector('.player-container');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const volumeBtn = document.getElementById('volume');
// 获取音量条元素
const volumeContainer = document.getElementById('volume-container');
const volumeFill = document.getElementById('volume-fill');

const screenBtn = document.getElementById('screen');
const audio = document.getElementById('audio');
const progress = document.getElementById('progress');
const progressContainer = document.getElementById('progress-container');
const title = document.getElementById('title');
const artist = document.getElementById('artist');
const cover = document.getElementById('cover');
const currTime = document.getElementById('currTime');
const durTime = document.getElementById('durTime');
const speedControl = document.querySelector('.speed-control');
const playlistBtn = document.getElementById('playlist-btn');
const closeSidebarBtn = document.getElementById('close-sidebar');
const sidebar = document.getElementById('sidebar');
const songListUl = document.getElementById('song-list');

const songs = [
    { name: '悠闲', artist: '姚永林25216950419', audioSrc: 'assets/image/Lofi_悠闲_轻松_空旷-完整版-猴子音悦houzi8.com.mp3', coverSrc: 'assets/image/DM_20251209193446_003.jpg' },
    { name: '动感节奏', artist: '姚永林25216950419', audioSrc: 'assets/image/动感节奏_喜剧预告_by_lulu_production-完整版.mp3', coverSrc: 'assets/image/DM_20251209193627_001.jpg' },
    { name: '民谣吉他', artist: '姚永林25216950419', audioSrc: 'assets/image/民谣吉他_明亮_快乐_愉悦_校园民谣-完整版-猴子音悦houzi8.com.mp3', coverSrc: 'assets/image/DM_20251209193627_002.jpg' }
];

let songIndex = 0;
let isPlaying = false;
let shouldAutoPlay = false;
let lastVolume = 1.0; // 记录静音前的音量

function initPlayer() {
    loadSong(songs[songIndex]);
    audio.volume = 1.0;
    updateVolumeUI(1.0); // 初始化 UI 为 100%
    renderPlaylist();
}

function renderPlaylist() {
    songListUl.innerHTML = '';
    songs.forEach((song, index) => {
        const li = document.createElement('li');
        li.classList.add('song-item');
        if (index === songIndex) li.classList.add('active');
        li.innerHTML = `<div class="song-item-name">${song.name}</div><div class="song-item-artist">${song.artist}</div>`;
        li.addEventListener('click', () => {
            if (songIndex !== index) {
                songIndex = index;
                loadSong(songs[songIndex]);
                playAudio();
                updatePlaylistActive();
            }
        });
        songListUl.appendChild(li);
    });
}

function updatePlaylistActive() {
    const items = document.querySelectorAll('.song-item');
    items.forEach((item, index) => {
        if (index === songIndex) {
            item.classList.add('active');
            item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else item.classList.remove('active');
    });
}

function loadSong(song) {
    title.innerText = song.name;
    artist.innerText = `作者: ${song.artist}`;
    cover.src = song.coverSrc;
    if (isPlaying) shouldAutoPlay = true;
    audio.src = song.audioSrc;
    progress.style.width = '0%';
    currTime.textContent = '00:00';
    durTime.textContent = '00:00';
}

async function playAudio() {
    try {
        isPlaying = true; shouldAutoPlay = true;
        musicContainer.classList.add('play'); updatePlayButton();
        await audio.play();
    } catch (error) {
        if (error.name !== 'AbortError') {
            console.error('播放失败:', error);
            isPlaying = false; shouldAutoPlay = false;
            musicContainer.classList.remove('play'); updatePlayButton();
        }
    }
}

function pauseAudio() {
    isPlaying = false; shouldAutoPlay = false;
    musicContainer.classList.remove('play'); updatePlayButton();
    audio.pause();
}

function togglePlay() { isPlaying ? pauseAudio() : playAudio(); }

function updatePlayButton() {
    const playIcon = playBtn.querySelector('i.fas');
    playIcon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
}

function switchSong(direction) {
    songIndex = direction === 'next' ? (songIndex + 1) % songs.length : (songIndex - 1 + songs.length) % songs.length;
    loadSong(songs[songIndex]);
    updatePlaylistActive();
}

function updateProgress(e) {
    const { duration, currentTime } = e.srcElement;
    if (isNaN(duration)) return;
    progress.style.width = `${(currentTime / duration) * 100}%`;
    currTime.textContent = formatTime(currentTime);
    durTime.textContent = formatTime(duration);
}

function formatTime(time) {
    if (isNaN(time)) return "00:00";
    return `${Math.floor(time / 60).toString().padStart(2, '0')}:${Math.floor(time % 60).toString().padStart(2, '0')}`;
}

function setProgress(e) {
    const duration = audio.duration;
    if (!isNaN(duration)) audio.currentTime = (e.offsetX / this.clientWidth) * duration;
}

// --- 音量逻辑 Start ---
function setVolume(e) {
    const width = this.clientWidth;
    const clickX = e.offsetX;
    let volume = clickX / width;
    if (volume < 0) volume = 0;
    if (volume > 1) volume = 1;

    audio.volume = volume;
    updateVolumeUI(volume);
}

function toggleVolume() {
    if (audio.volume > 0) {
        lastVolume = audio.volume;
        audio.volume = 0;
        updateVolumeUI(0);
    } else {
        let target = lastVolume > 0 ? lastVolume : 1;
        audio.volume = target;
        updateVolumeUI(target);
    }
}

function updateVolumeUI(volume) {
    volumeFill.style.width = `${volume * 100}%`;
    const icon = volumeBtn.querySelector('i.fas');
    icon.className = '';
    if (volume === 0) icon.classList.add('fas', 'fa-volume-mute');
    else if (volume < 0.5) icon.classList.add('fas', 'fa-volume-down');
    else icon.classList.add('fas', 'fa-volume-up');
}
// --- 音量逻辑 End ---

function toggleFullscreen() {
    !document.fullscreenElement ? document.documentElement.requestFullscreen().catch(err => { }) : (document.exitFullscreen && document.exitFullscreen());
}

let speeds = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];
let speedIndex = 2;
function toggleSpeed() {
    speedIndex = (speedIndex + 1) % speeds.length;
    audio.playbackRate = speeds[speedIndex];
    speedControl.textContent = `${speeds[speedIndex].toFixed(1)}X`;
}

playBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', () => switchSong('prev'));
nextBtn.addEventListener('click', () => switchSong('next'));

// 音量事件
volumeBtn.addEventListener('click', toggleVolume);
volumeContainer.addEventListener('click', setVolume);

screenBtn.addEventListener('click', toggleFullscreen);
speedControl.addEventListener('click', toggleSpeed);
audio.addEventListener('timeupdate', updateProgress);
progressContainer.addEventListener('click', setProgress);
audio.addEventListener('ended', () => switchSong('next'));

audio.addEventListener('canplay', () => {
    if (audio.duration) durTime.textContent = formatTime(audio.duration);
    if (shouldAutoPlay) playAudio();
});

playlistBtn.addEventListener('click', (e) => { e.stopPropagation(); sidebar.classList.add('active'); });
closeSidebarBtn.addEventListener('click', () => sidebar.classList.remove('active'));
document.addEventListener('click', (e) => {
    if (sidebar.classList.contains('active') && !sidebar.contains(e.target) && !playlistBtn.contains(e.target)) {
        sidebar.classList.remove('active');
    }
});
document.addEventListener('keydown', (e) => { if (e.code === 'Space') { e.preventDefault(); togglePlay(); } });

initPlayer();