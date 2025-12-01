const canvas = document.getElementById('wheelCanvas');
const ctx = canvas.getContext('2d');

const spinButton = document.getElementById('spinButton');
const updateButton = document.getElementById('updateButton');
const segmentsInput = document.getElementById('segmentsInput');
const resultDiv = document.getElementById('result');

let segments = [];
let currentAngle = 0;
let isSpinning = false;

window.addEventListener('load', () => {
    updateSegmentsFromInput();
    drawWheel(currentAngle);
});

updateButton.addEventListener('click', () => {
    updateSegmentsFromInput();
    drawWheel(currentAngle);
    resultDiv.textContent = '';
});

spinButton.addEventListener('click', () => {
    if (isSpinning || segments.length === 0) return;
    spinWheel();
});

function updateSegmentsFromInput() {
    const rawText = segmentsInput.value;
    const lines = rawText
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.length > 0);

    segments = lines;
}

function drawWheel(angle) {
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 10;

    ctx.clearRect(0, 0, width, height);

    if (segments.length === 0) {
        ctx.fillStyle = '#ccc';
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#333';
        ctx.font = '16px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Adaugă provocări', centerX, centerY);
        return;
    }

    const arc = (2 * Math.PI) / segments.length;

    for (let i = 0; i < segments.length; i++) {
        const startAngle = angle + i * arc;
        const endAngle = startAngle + arc;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, endAngle);
        ctx.closePath();

        const hue = (i * 360 / segments.length) % 360;
        ctx.fillStyle = `hsl(${hue}, 70%, 60%)`;
        ctx.fill();

        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();
    }

    for (let i = 0; i < segments.length; i++) {
        const text = segments[i];
        const startAngle = angle + i * arc;
        const middleAngle = startAngle + arc / 2;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(middleAngle);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 13px sans-serif';

        const textRadius = radius - 10;
        wrapText(ctx, text, textRadius, 0, 14, textRadius - 90);

        ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(centerX, centerY, 40, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();

    ctx.fillStyle = '#333';
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SPIN', centerX, centerY);
}

function wrapText(ctx, text, x, y, lineHeight, maxWidth) {
    const words = text.split(' ');
    let line = '';
    let lines = [];

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        if (testWidth > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
        } else {
            line = testLine;
        }
    }
    lines.push(line);

    const totalHeight = lineHeight * lines.length;
    let offsetY = y - totalHeight / 2 + lineHeight / 2;

    for (let i = 0; i < lines.length; i++) {
        ctx.fillText(lines[i], x, offsetY);
        offsetY += lineHeight;
    }
}

function spinWheel() {
    isSpinning = true;
    spinButton.disabled = true;
    resultDiv.textContent = 'Se învârte...';

    const arc = (2 * Math.PI) / segments.length;

    const extraTurns = 4 + Math.random() * 2; 
    const finalAngle = currentAngle + extraTurns * 2 * Math.PI;
    const duration = 4000; 

    const startAngle = currentAngle;
    const startTime = performance.now();

    function animate(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const angle = startAngle + (finalAngle - startAngle) * eased;
        currentAngle = angle;

        drawWheel(currentAngle);

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            finishSpin();
        }
    }

    requestAnimationFrame(animate);
}

function finishSpin() {
    let normalizedAngle = currentAngle % (2 * Math.PI);
    if (normalizedAngle < 0) normalizedAngle += 2 * Math.PI;

    const arc = (2 * Math.PI) / segments.length;
    const pointerAngle = -Math.PI / 2;
    let diff = pointerAngle - normalizedAngle;
    diff = (diff + 2 * Math.PI) % (2 * Math.PI);

    let index = Math.floor(diff / arc);
    if (index < 0) index = 0;
    if (index >= segments.length) index = segments.length - 1;

    const selected = segments[index];
    resultDiv.textContent = 'Provocarea aleasa: ' + selected;
    isSpinning = false;
    spinButton.disabled = false;
}
