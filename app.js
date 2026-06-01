const charImg = new Image();
charImg.src = 'character.png';

const npcImg = new Image();
npcImg.src = 'npc.png';

const danceImg = new Image();
danceImg.src = 'dance.jpg';

const vocalImg = new Image();
vocalImg.src = 'vocal.jpg';

const successImg = new Image();
successImg.src = 'success.jpg';

class GameManager {
    constructor() {
        this.money = 0;
        this.vocal = 0;
        this.dance = 0;
        this.score = 0;
        this.currentScene = null;
        this.scenes = {};
    }

    addScene(name, scene) {
        this.scenes[name] = scene;
    }

    changeScene(name) {
        if (this.currentScene) this.currentScene.exit();
        this.currentScene = this.scenes[name];
        if (this.currentScene) this.currentScene.enter();
        this.updateUI();
    }

    updateUI() {
        document.getElementById('stat-money').textContent = this.money;
        document.getElementById('stat-vocal').textContent = this.vocal;
        document.getElementById('stat-dance').textContent = this.dance;
        document.getElementById('stat-score').textContent = this.score;
    }

    reset() {
        this.money = 0;
        this.vocal = 0;
        this.dance = 0;
        this.score = 0;
        this.updateUI();
    }
}

class Scene {
    constructor(gm, canvas, ctx) {
        this.gm = gm;
        this.canvas = canvas;
        this.ctx = ctx;
        this.particles = [];
    }
    enter() { this.particles = []; }
    exit() {}
    update(dt) {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            let p = this.particles[i];
            p.y -= p.speed * (dt/16);
            p.life -= dt;
            if (p.life <= 0) this.particles.splice(i, 1);
        }
    }
    draw() {}
    handleInput(key) {}
    handleClick() {}

    addParticle(x, y, text, color) {
        this.particles.push({ x, y, text, color, life: 1000, speed: 2 });
    }
    drawParticles() {
        this.ctx.font = '24px "DungGeunMo"';
        this.ctx.textAlign = 'center';
        for (let p of this.particles) {
            this.ctx.fillStyle = p.color;
            this.ctx.globalAlpha = Math.max(0, p.life / 1000);
            this.ctx.fillText(p.text, p.x, p.y);
        }
        this.ctx.globalAlpha = 1.0;
    }
}

class TitleScene extends Scene {
    enter() {
        super.enter();
        document.getElementById('ui-layer').classList.add('hidden');
    }
    update(dt) {
        super.update(dt);
        this.blink = Math.floor(Date.now() / 500) % 2 === 0;
    }
    draw() {
        this.ctx.fillStyle = '#fff9fc';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Decor
        this.ctx.font = '50px sans-serif';
        this.ctx.fillText('⭐', 150, 150);
        this.ctx.fillText('🎤', 650, 200);
        this.ctx.fillText('🎵', 200, 450);
        this.ctx.fillText('✨', 600, 450);

        // Character
        if (charImg.complete && charImg.naturalHeight !== 0) {
            // draw image scaled
            const size = 200;
            this.ctx.drawImage(charImg, this.canvas.width/2 - size/2, this.canvas.height/2 - size/2 - 20, size, size);
        } else {
            this.ctx.font = '150px sans-serif';
            this.ctx.fillText('👧', this.canvas.width/2, this.canvas.height/2 - 20);
        }

        this.ctx.fillStyle = '#ff9a9e';
        this.ctx.font = 'bold 50px "DungGeunMo"';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('나의 아이돌 데뷔 프로젝트', this.canvas.width/2, 100);

        if (this.blink) {
            this.ctx.fillStyle = '#ff9a9e';
            this.ctx.font = '30px "DungGeunMo"';
            this.ctx.fillText('[ 화면을 클릭하여 시작하기 ]', this.canvas.width/2, this.canvas.height - 80);
        }
    }
    handleClick() {
        this.gm.changeScene('story_intro');
    }
}

class StoryScene extends Scene {
    constructor(gm, canvas, ctx, dialogues, nextScene) {
        super(gm, canvas, ctx);
        this.dialogues = dialogues;
        this.nextScene = nextScene;
    }
    enter() {
        super.enter();
        document.getElementById('ui-layer').classList.remove('hidden');
        this.idx = 0;
    }
    draw() {
        this.ctx.fillStyle = '#fecfef';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const d = this.dialogues[this.idx];
        
        let isEnding = (this.nextScene === 'title');

        // bg or character
        if (isEnding && successImg.complete && successImg.naturalHeight !== 0) {
            const size = 300;
            this.ctx.drawImage(successImg, this.canvas.width/2 - size/2, this.canvas.height/2 - size/2 - 50, size, size);
        } else if (d.speaker === '소녀' && charImg.complete && charImg.naturalHeight !== 0) {
            const size = 250;
            this.ctx.drawImage(charImg, this.canvas.width/2 - size/2, this.canvas.height/2 - size/2 - 50, size, size);
        } else if (d.speaker !== '소녀' && npcImg.complete && npcImg.naturalHeight !== 0) {
            const size = 250;
            this.ctx.drawImage(npcImg, this.canvas.width/2 - size/2, this.canvas.height/2 - size/2 - 50, size, size);
        } else {
            this.ctx.font = '150px sans-serif';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText(d.emoji || '👧', this.canvas.width/2, this.canvas.height/2 - 50);
        }

        // dialog box
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
        this.ctx.beginPath();
        this.ctx.roundRect(40, this.canvas.height - 160, this.canvas.width - 80, 120, 20);
        this.ctx.fill();
        this.ctx.lineWidth = 4;
        this.ctx.strokeStyle = '#ff9a9e';
        this.ctx.stroke();

        this.ctx.fillStyle = '#ff9a9e';
        this.ctx.font = 'bold 24px "DungGeunMo"';
        this.ctx.textAlign = 'left';
        this.ctx.textBaseline = 'top';
        this.ctx.fillText(d.speaker, 60, this.canvas.height - 140);

        this.ctx.fillStyle = '#4a4a4a';
        this.ctx.font = '22px "DungGeunMo"';
        this.ctx.fillText(d.text, 60, this.canvas.height - 90);

        // Click indicator
        const blink = Math.floor(Date.now() / 500) % 2 === 0;
        if (blink) {
            this.ctx.fillStyle = '#ff9a9e';
            this.ctx.fillText('▶', this.canvas.width - 80, this.canvas.height - 60);
        }
    }
    handleClick() {
        this.idx++;
        if (this.idx >= this.dialogues.length) {
            this.gm.changeScene(this.nextScene);
        }
    }
}

class AlbaScene extends Scene {
    enter() {
        super.enter();
        this.targetMoney = 3000;
        this.currentTask = this.getRandomTask();
    }
    getRandomTask() {
        const tasks = [
            { key: 'ArrowUp', label: '주문 받기 (↑)', icon: '📝' },
            { key: 'ArrowDown', label: '계산 하기 (↓)', icon: '💳' },
            { key: 'ArrowLeft', label: '왼쪽 서빙 (←)', icon: '☕' },
            { key: 'ArrowRight', label: '오른쪽 서빙 (→)', icon: '☕' }
        ];
        return tasks[Math.floor(Math.random() * tasks.length)];
    }
    update(dt) { super.update(dt); }
    draw() {
        this.ctx.fillStyle = '#ffeb3b';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = '#4a4a4a';
        this.ctx.font = 'bold 30px "DungGeunMo"';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(`아르바이트 스테이지 (목표: ${this.targetMoney}원)`, this.canvas.width/2, 80);

        this.ctx.font = '100px sans-serif';
        this.ctx.fillText(this.currentTask.icon, this.canvas.width/2, this.canvas.height/2 - 50);

        this.ctx.fillStyle = '#ff9a9e';
        this.ctx.font = '40px "DungGeunMo"';
        this.ctx.fillText(this.currentTask.label, this.canvas.width/2, this.canvas.height/2 + 80);

        this.drawParticles();
    }
    handleInput(key) {
        if (!key.startsWith('Arrow')) return;
        if (key === this.currentTask.key) {
            this.gm.money += 1000;
            this.gm.updateUI();
            this.addParticle(this.canvas.width/2, this.canvas.height/2, '알바비 +1000원! 💖', '#e84393');
            
            if (this.gm.money >= this.targetMoney) {
                setTimeout(() => this.gm.changeScene('story_music'), 1000);
            } else {
                this.currentTask = this.getRandomTask();
            }
        } else {
            this.addParticle(this.canvas.width/2, this.canvas.height/2, '주문을 놓쳤어요! 💦', '#d63031');
        }
    }
}

class SequenceScene extends Scene {
    constructor(gm, canvas, ctx, title, nextScene, statType) {
        super(gm, canvas, ctx);
        this.title = title;
        this.nextScene = nextScene;
        this.statType = statType; // 'vocal' or 'dance'
    }
    enter() {
        super.enter();
        this.rounds = 3;
        this.currentRound = 0;
        this.generateSequence();
        this.poseIndex = 0;
    }
    generateSequence() {
        const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
        this.sequence = [];
        for(let i=0; i<4; i++) {
            this.sequence.push(keys[Math.floor(Math.random() * keys.length)]);
        }
        this.inputIndex = 0;
    }
    update(dt) { super.update(dt); }
    draw() {
        this.ctx.fillStyle = this.statType === 'vocal' ? '#81ecec' : '#a29bfe';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 40px "DungGeunMo"';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(this.title, this.canvas.width/2, 80);

        // draw character
        let currentImg = charImg;
        if (this.statType === 'vocal' && vocalImg.complete && vocalImg.naturalHeight !== 0) {
            currentImg = vocalImg;
        } else if (this.statType === 'dance' && danceImg.complete && danceImg.naturalHeight !== 0) {
            currentImg = danceImg;
        }

        if (currentImg.complete && currentImg.naturalHeight !== 0) {
            const size = 200;
            // add bounce effect based on poseIndex for dance
            const bounce = (this.poseIndex % 2 === 0) ? 0 : -20;
            this.ctx.drawImage(currentImg, this.canvas.width/2 - size/2, this.canvas.height/2 - size/2 - 60 + bounce, size, size);
        } else {
            const poses = ['💃', '🏃‍♀️', '👯‍♀️', '🎤', '👩‍🎤'];
            this.ctx.font = '120px sans-serif';
            this.ctx.fillText(poses[this.poseIndex % poses.length], this.canvas.width/2, this.canvas.height/2 - 60);
        }

        // draw sequence
        const iconMap = { 'ArrowUp':'↑', 'ArrowDown':'↓', 'ArrowLeft':'←', 'ArrowRight':'→' };
        
        let startX = this.canvas.width/2 - (4 * 60) / 2 + 30;
        for (let i=0; i<4; i++) {
            this.ctx.fillStyle = (i < this.inputIndex) ? '#fdcb6e' : 'white';
            this.ctx.font = '50px sans-serif';
            this.ctx.fillText(iconMap[this.sequence[i]], startX + i*60, this.canvas.height - 150);
        }

        this.drawParticles();
    }
    handleInput(key) {
        if (!key.startsWith('Arrow')) return;

        if (key === this.sequence[this.inputIndex]) {
            this.inputIndex++;
            this.poseIndex++;
            if (this.inputIndex >= 4) {
                // Success round
                this.addParticle(this.canvas.width/2, this.canvas.height/2, '퍼펙트! ⭐', '#fdcb6e');
                if (this.statType === 'vocal') this.gm.vocal += 10;
                else this.gm.dance += 10;
                this.gm.updateUI();
                
                this.currentRound++;
                if (this.currentRound >= this.rounds) {
                    setTimeout(() => this.gm.changeScene(this.nextScene), 1000);
                } else {
                    this.generateSequence();
                }
            }
        } else {
            this.addParticle(this.canvas.width/2, this.canvas.height/2, '틀렸어요! 💦', '#ff7675');
            this.inputIndex = 0; // reset sequence on fail
        }
    }
}

class AuditionScene extends Scene {
    enter() {
        super.enter();
        this.notes = [];
        this.spawnTimer = 0;
        this.score = 0;
        this.targetScore = 150; 
        this.state = 'playing';
        this.timer = 15; // 15 seconds audition
    }
    update(dt) {
        super.update(dt);
        if (this.state !== 'playing') return;

        this.timer -= dt/1000;
        if (this.timer <= 0) {
            this.state = 'done';
            if (this.score + this.gm.vocal + this.gm.dance >= this.targetScore) {
                setTimeout(() => this.gm.changeScene('story_ending'), 2000);
                this.addParticle(this.canvas.width/2, this.canvas.height/2, '합격입니다!! 🎉', '#fdcb6e');
            } else {
                this.gm.vocal = Math.floor(this.gm.vocal * 0.5); // keep some stats
                this.gm.dance = Math.floor(this.gm.dance * 0.5);
                this.gm.updateUI();
                setTimeout(() => this.gm.changeScene('story_fail'), 2000);
                this.addParticle(this.canvas.width/2, this.canvas.height/2, '불합격... 다시 연습하자 💦', '#ff7675');
            }
            return;
        }

        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0) {
            const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
            this.notes.push({
                key: keys[Math.floor(Math.random()*4)],
                x: this.canvas.width,
                y: this.canvas.height/2 + (Math.random()*100 - 50)
            });
            this.spawnTimer = 500; // fast spawn
        }

        for (let i = this.notes.length - 1; i >= 0; i--) {
            this.notes[i].x -= 5 * (dt/16); // move left
            if (this.notes[i].x < 0) {
                this.notes.splice(i, 1);
                this.score = Math.max(0, this.score - 5);
                this.gm.score = this.score;
                this.gm.updateUI();
                this.addParticle(100, this.canvas.height/2, 'Miss!', '#d63031');
            }
        }
    }
    draw() {
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Stage lights
        this.ctx.fillStyle = 'rgba(253, 203, 110, 0.2)';
        this.ctx.beginPath();
        this.ctx.moveTo(this.canvas.width/2, 0);
        this.ctx.lineTo(this.canvas.width/2 - 200, this.canvas.height);
        this.ctx.lineTo(this.canvas.width/2 + 200, this.canvas.height);
        this.ctx.fill();

        this.ctx.fillStyle = 'white';
        this.ctx.font = 'bold 30px "DungGeunMo"';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('최종 오디션 무대', this.canvas.width/2, 60);

        let currentTotal = this.score + this.gm.vocal + this.gm.dance;
        this.ctx.font = '20px "DungGeunMo"';
        this.ctx.fillText(`남은 시간: ${Math.ceil(this.timer)}초 | 현재 총점: ${currentTotal} / 목표: ${this.targetScore}`, this.canvas.width/2, 100);

        if (charImg.complete && charImg.naturalHeight !== 0) {
            const size = 150;
            this.ctx.drawImage(charImg, 150 - size/2, this.canvas.height/2 - size/2, size, size);
        } else {
            this.ctx.font = '100px sans-serif';
            this.ctx.fillText('👩‍🎤', 150, this.canvas.height/2);
        }

        // Target Box
        this.ctx.strokeStyle = '#fdcb6e';
        this.ctx.lineWidth = 4;
        this.ctx.strokeRect(100, this.canvas.height/2 - 60, 100, 100);

        const iconMap = { 'ArrowUp':'↑', 'ArrowDown':'↓', 'ArrowLeft':'←', 'ArrowRight':'→' };
        for (let note of this.notes) {
            this.ctx.fillStyle = '#ff9a9e';
            this.ctx.beginPath();
            this.ctx.arc(note.x, note.y, 30, 0, Math.PI*2);
            this.ctx.fill();
            this.ctx.fillStyle = 'white';
            this.ctx.font = '30px sans-serif';
            this.ctx.fillText(iconMap[note.key], note.x, note.y+10);
        }

        this.drawParticles();
    }
    handleInput(key) {
        if (this.state !== 'playing') return;
        if (!key.startsWith('Arrow')) return;

        let hit = false;
        for (let i = 0; i < this.notes.length; i++) {
            if (this.notes[i].key === key && this.notes[i].x > 50 && this.notes[i].x < 200) {
                this.score += 10;
                this.gm.score = this.score;
                this.gm.updateUI();
                this.addParticle(150, this.canvas.height/2, '심사위원 반응 굿! ✨', '#fdcb6e');
                this.notes.splice(i, 1);
                hit = true;
                break;
            }
        }
        if (!hit) {
            this.score = Math.max(0, this.score - 5);
            this.gm.score = this.score;
            this.gm.updateUI();
            this.addParticle(150, this.canvas.height/2, '아쉬운 실수! 💦', '#ff7675');
        }
    }
}

// ---------------- DIALOGUES ----------------
const introDialogues = [
    { speaker: '소녀', text: '와... 정말 멋있다.', emoji: '📺' },
    { speaker: '소녀', text: '나도 언젠가 저 무대 위에 서고 싶어!', emoji: '🤩' },
    { speaker: '소녀', text: '아이돌이 되려면 노래랑 춤을 배워야 할 텐데...', emoji: '🤔' },
    { speaker: '소녀', text: '그래! 먼저 학원비를 벌기 위해 아르바이트를 하자!', emoji: '💪' }
];

const musicDialogues = [
    { speaker: '소녀', text: '학원비를 모두 모았어! 드디어 음악 학원에 왔어!', emoji: '🎹' },
    { speaker: '선생님', text: '아이돌이 되려면 정확한 음감과 노래 연습이 중요해요.', emoji: '👩‍🏫' },
    { speaker: '선생님', text: '지금부터 화면에 나타나는 방향키 패턴을 입력해봅시다!', emoji: '👩‍🏫' },
    { speaker: '소녀', text: '네! 열심히 할게요!', emoji: '🔥' }
];

const danceDialogues = [
    { speaker: '소녀', text: '노래 연습은 끝났어. 이제 춤도 배워야 해!', emoji: '🩰' },
    { speaker: '선생님', text: '무대 위에서 자신감 있게! 리듬에 맞춰 동작을 따라 해보세요!', emoji: '🕺' },
    { speaker: '소녀', text: '좋아요! 끝까지 해볼게요!', emoji: '✨' }
];

const auditionDialogues = [
    { speaker: '소녀', text: '드디어 오디션 날이야... 열심히 연습했으니까 할 수 있어!', emoji: '🏢' },
    { speaker: '심사위원', text: '지원자분, 들어오세요.', emoji: '🕴️' },
    { speaker: '소녀', text: '네! (긴장되지만 최선을 다하자!)', emoji: '🥺' }
];

const endingDialogues = [
    { speaker: '심사위원', text: '축하합니다. 합격입니다!', emoji: '🎉' },
    { speaker: '소녀', text: '정말요? 드디어 내 꿈에 한 발짝 다가갔어!', emoji: '😭' },
    { speaker: '소녀', text: '포기하지 않고 노력해서 정말 다행이야!', emoji: '✨' },
    { speaker: '시스템', text: '오디션 합격! 아이돌 데뷔 성공! 당신의 꿈이 현실이 되었습니다!', emoji: '💖' }
];

const failDialogues = [
    { speaker: '심사위원', text: '가능성은 충분하지만, 아직 연습이 더 필요합니다.', emoji: '🕴️' },
    { speaker: '소녀', text: '아쉽지만... 포기하지 않을 거야. 할 수 있어!', emoji: '🔥' },
    { speaker: '소녀', text: '다시 노래 연습부터 시작해서 꼭 합격할 거야!', emoji: '💪' }
];

// MAIN SETUP
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const gm = new GameManager();

gm.addScene('title', new TitleScene(gm, canvas, ctx));
gm.addScene('story_intro', new StoryScene(gm, canvas, ctx, introDialogues, 'stage_alba'));
gm.addScene('stage_alba', new AlbaScene(gm, canvas, ctx));
gm.addScene('story_music', new StoryScene(gm, canvas, ctx, musicDialogues, 'stage_music'));
gm.addScene('stage_music', new SequenceScene(gm, canvas, ctx, '보컬 연습', 'story_dance', 'vocal'));
gm.addScene('story_dance', new StoryScene(gm, canvas, ctx, danceDialogues, 'stage_dance'));
gm.addScene('stage_dance', new SequenceScene(gm, canvas, ctx, '댄스 연습', 'story_audition', 'dance'));
gm.addScene('story_audition', new StoryScene(gm, canvas, ctx, auditionDialogues, 'stage_audition'));
gm.addScene('stage_audition', new AuditionScene(gm, canvas, ctx));
gm.addScene('story_ending', new StoryScene(gm, canvas, ctx, endingDialogues, 'title'));
gm.addScene('story_fail', new StoryScene(gm, canvas, ctx, failDialogues, 'stage_music'));

gm.changeScene('title');

let lastTime = 0;
function loop(ts) {
    const dt = ts - lastTime;
    lastTime = ts;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (gm.currentScene) {
        gm.currentScene.update(dt);
        gm.currentScene.draw();
    }
    requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

window.addEventListener('keydown', e => {
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key)) e.preventDefault();
    if (gm.currentScene) {
        if (e.key === ' ' && (gm.currentScene instanceof StoryScene || gm.currentScene instanceof TitleScene || (gm.currentScene instanceof AlbaScene && gm.currentScene.state === 'done'))) {
            gm.currentScene.handleClick();
        } else if (e.key === ' ' && gm.currentScene instanceof TitleScene) {
            gm.currentScene.handleClick();
        } else {
            gm.currentScene.handleInput(e.key);
        }
    }
});
canvas.addEventListener('mousedown', () => {
    if (gm.currentScene) gm.currentScene.handleClick();
});
canvas.addEventListener('touchstart', e => {
    e.preventDefault();
    if (gm.currentScene) gm.currentScene.handleClick();
});
