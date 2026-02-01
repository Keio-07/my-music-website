class MusicPlayer {
    constructor() {
        this.audio = document.getElementById('audioPlayer');
        this.playBtn = document.getElementById('playBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.progressBar = document.querySelector('.progress-bar');
        this.progress = document.querySelector('.progress');
        this.currentTimeEl = document.getElementById('currentTime');
        this.durationEl = document.getElementById('duration');
        this.songTitleEl = document.getElementById('songTitle');
        this.artistEl = document.getElementById('artist');
        this.albumCoverEl = document.getElementById('albumCover');
        this.playlistEl = document.getElementById('playlist');
        
        // 音乐列表（需要根据实际文件修改）
        this.musicList = [
            {
                title: "glow",
                artist: "H△G",
                src: "music/glow.mp3",
                cover: "images/H△G - glow.jpg"
            },
            {
                title: "遠い日のNostalgia",
                artist: "ZARD",
                src: "music/遠い日のNostalgia.mp3",
                cover: "images/ZARD Best Request ～35th Anniversary～.jpg"
            },
            {
                title: "Oh my love",
                artist: "ZARD",
                src: "music/Oh my love.mp3",
                cover: "images/ZARD Best Request ～35th Anniversary～.jpg"
            }
        ];
        
        this.currentSongIndex = 0;
        this.isPlaying = false;
        this.isShuffled = false;
        this.isRepeated = false;
        this.shuffledList = [...this.musicList];
        
        this.init();
    }
    
    init() {
        this.loadMusicList();
        this.setupEventListeners();
        this.loadSong(this.currentSongIndex);
        this.updatePlaylistDisplay();
    }
    
    loadMusicList() {
        // 这里可以添加从服务器动态获取音乐列表的功能
        console.log('音乐列表加载完成:', this.musicList);
    }
    
    setupEventListeners() {
        // 播放/暂停按钮
        this.playBtn.addEventListener('click', () => this.togglePlay());
        
        // 上一首/下一首
        this.prevBtn.addEventListener('click', () => this.prevSong());
        this.nextBtn.addEventListener('click', () => this.nextSong());
        
        // 进度条控制
        this.progressBar.addEventListener('click', (e) => {
            const clickX = e.offsetX;
            const width = this.progressBar.clientWidth;
            const duration = this.audio.duration;
            
            this.audio.currentTime = (clickX / width) * duration;
        });
        
        // 音量控制
        this.volumeSlider.addEventListener('input', (e) => {
            this.audio.volume = e.target.value / 100;
        });
        
        // 随机播放
        this.shuffleBtn.addEventListener('click', () => {
            this.isShuffled = !this.isShuffled;
            this.shuffleBtn.classList.toggle('active', this.isShuffled);
            if (this.isShuffled) {
                this.createShuffledList();
            }
        });
        
        // 循环播放
        this.repeatBtn.addEventListener('click', () => {
            this.isRepeated = !this.isRepeated;
            this.repeatBtn.classList.toggle('active', this.isRepeated);
            this.audio.loop = this.isRepeated;
        });
        
        // 音频事件监听
        this.audio.addEventListener('timeupdate', () => this.updateProgress());
        this.audio.addEventListener('ended', () => this.onSongEnd());
        this.audio.addEventListener('loadedmetadata', () => this.updateDuration());
        
        // 键盘快捷键
        document.addEventListener('keydown', (e) => {
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.togglePlay();
                    break;
                case 'ArrowLeft':
                    this.seek(-10);
                    break;
                case 'ArrowRight':
                    this.seek(10);
                    break;
                case 'ArrowUp':
                    this.adjustVolume(10);
                    break;
                case 'ArrowDown':
                    this.adjustVolume(-10);
                    break;
            }
        });
    }
    
    loadSong(index) {
        if (index < 0 || index >= this.musicList.length) return;
        
        const song = this.musicList[index];
        this.audio.src = song.src;
        this.songTitleEl.textContent = song.title;
        this.artistEl.textContent = song.artist;
        this.albumCoverEl.src = song.cover;
        
        this.currentSongIndex = index;
        this.updatePlaylistDisplay();
        
        if (this.isPlaying) {
            this.audio.play().catch(e => console.log('自动播放被阻止:', e));
        }
    }
    
    togglePlay() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }
    
    play() {
        this.audio.play().catch(e => {
            console.log('播放失败:', e);
            // 如果自动播放被阻止，显示提示
            alert('请点击播放按钮开始播放音乐');
        });
        this.isPlaying = true;
        this.playBtn.innerHTML = '<i class="fas fa-pause"></i>';
        this.playBtn.classList.add('playing');
    }
    
    pause() {
        this.audio.pause();
        this.isPlaying = false;
        this.playBtn.innerHTML = '<i class="fas fa-play"></i>';
        this.playBtn.classList.remove('playing');
    }
    
    prevSong() {
        let newIndex = this.currentSongIndex - 1;
        if (newIndex < 0) newIndex = this.musicList.length - 1;
        this.loadSong(newIndex);
        if (this.isPlaying) this.play();
    }
    
    nextSong() {
        let newIndex = this.currentSongIndex + 1;
        if (newIndex >= this.musicList.length) newIndex = 0;
        this.loadSong(newIndex);
        if (this.isPlaying) this.play();
    }
    
    createShuffledList() {
        this.shuffledList = [...this.musicList];
        for (let i = this.shuffledList.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.shuffledList[i], this.shuffledList[j]] = [this.shuffledList[j], this.shuffledList[i]];
        }
    }
    
    updateProgress() {
        const currentTime = this.audio.currentTime;
        const duration = this.audio.duration;
        
        if (duration) {
            const progressPercent = (currentTime / duration) * 100;
            this.progress.style.width = `${progressPercent}%`;
            
            // 更新时间显示
            this.currentTimeEl.textContent = this.formatTime(currentTime);
        }
    }
    
    updateDuration() {
        if (this.audio.duration) {
            this.durationEl.textContent = this.formatTime(this.audio.duration);
        }
    }
    
    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    
    onSongEnd() {
        if (!this.isRepeated) {
            this.nextSong();
        }
    }
    
    seek(seconds) {
        this.audio.currentTime += seconds;
    }
    
    adjustVolume(change) {
        let newVolume = this.audio.volume * 100 + change;
        newVolume = Math.max(0, Math.min(100, newVolume));
        this.audio.volume = newVolume / 100;
        this.volumeSlider.value = newVolume;
    }
    
    updatePlaylistDisplay() {
        this.playlistEl.innerHTML = '';
        
        this.musicList.forEach((song, index) => {
            const item = document.createElement('div');
            item.className = `playlist-item ${index === this.currentSongIndex ? 'active' : ''}`;
            
            item.innerHTML = `
                <img src="${song.cover}" alt="${song.title}">
                <div class="song-details">
                    <h4>${song.title}</h4>
                    <p>${song.artist}</p>
                </div>
            `;
            
            item.addEventListener('click', () => {
                this.loadSong(index);
                if (this.isPlaying) this.play();
            });
            
            this.playlistEl.appendChild(item);
        });
    }
    
    // 添加新歌曲到播放列表（如果需要动态添加）
    addSong(song) {
        this.musicList.push(song);
        this.updatePlaylistDisplay();
    }
}

// 初始化播放器
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();
    
    // 将播放器实例附加到window对象，便于调试
    window.musicPlayer = player;
});