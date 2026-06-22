new p5(function (p) {
    let container;
    let layoutMode = 2;
    window.setLayoutMode = function (mode) { layoutMode = mode; p.redraw(); };
    let selectedBug = null;
    let selectedFlower = null;
    let selectedPatterns = [null, null];
    let selectedPatternScales = [1.9, 1.2];
    let selectedPattern = null;
    let selectedPatternScale = 1.9;
    let selectedSwatch = 0;
    let selectedCenter = null;

    let borderCenterColors = [
        [255, 136, 235], [204, 173, 255], [129, 200, 255], [69, 224, 221],
        [200, 255, 128], [255, 200, 128], [255, 255, 200], [255, 255, 255],
        [255, 180, 180], [180, 255, 220], [220, 200, 255]
    ];
    let thinBorderCenterColors = [
        [255, 136, 235], [204, 173, 255], [129, 200, 255], [69, 224, 221],
        [200, 255, 128], [255, 200, 128], [255, 255, 200]
    ];
    let cdR;
    let bugImages = [];
    window.bugImages = bugImages;
    let flowerImages = [];
    let borderImgs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (n) {
        let img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = 'border/border-' + n + '.png';
        img.onload = function () { p.redraw(); };
        return img;
    });

    let thinBorderImgs = ['thinner-border1', 'thinner-border2', 'thinner-border3', 'thinner-border4', 'thinner-border5', 'thinner-border6', 'thinner-border7'].map(function (name) {
        let img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = 'thin-border/' + name + '.png';
        img.onload = function () { p.redraw(); };
        return img;
    });

   
    let swatchThemes = [
        { fill: [69,  224, 221,100], stripe: [255, 136, 235,100], ring: [255, 255, 255], inner: [255, 136, 235], center: [255, 255, 255] },
        { fill: [255, 136, 235,100], stripe: [255, 255, 255,100], ring: [255, 255, 255], inner: [204, 173, 255], center: [255, 255, 255] },
        { fill: [176, 232, 232],     stripe: [255, 255, 255],     ring: [255, 255, 255], inner: [129, 200, 255], center: [255, 255, 255] },
        { fill: [69,  224, 221],     stripe: [204, 173, 255],     ring: [255, 255, 255], inner: [204, 173, 255], center: [255, 255, 255] },
        { fill: [200, 255, 128],     stripe: [255, 255, 255],     ring: [255, 255, 255], inner: [200, 255, 128], center: [255, 255, 255] },
        { fill: [204, 173,  255],    stripe: [255, 255, 255,100], ring: [255, 255, 255], inner: [255, 136, 235], center: [255, 255, 255] },
        { fill: [250, 255,  176],    stripe: [255, 136, 235,100], ring: [255, 255, 255], inner: [255, 136, 235], center: [255, 255, 255] },
        { fill: [200, 255,  128],    stripe: [69,  224, 221],     ring: [255, 255, 255], inner: [69,  224, 221], center: [255, 255, 255] },
    ];

    p.setup = function () {
        container = document.getElementById('cd-canvas');
        let panel = document.getElementById('right-panel');
        let canvas = p.createCanvas(panel.offsetWidth, panel.offsetHeight);
        canvas.parent('cd-canvas');
        p.pixelDensity(window.devicePixelRatio || 1);
        cdR = Math.min(p.width, p.height) * 0.42;
        p.colorMode(p.RGB, 255);

        document.querySelectorAll('.bug-item img').forEach(function (img, i) {
            bugImages[i] = img;
            if (!img.complete) img.onload = function () { p.redraw(); };
        });

        document.querySelectorAll('.flower-item img').forEach(function (img, i) {
            flowerImages[i] = img;
            if (!img.complete) img.onload = function () { p.redraw(); };
        });

        setupClicks();
        setupSwatches();
        p.noLoop();
    };

    p.draw = function () {
        p.clear();
        drawCD();
    };


    function setupClicks() {
        document.querySelectorAll('.pattern-col').forEach(function (col) {
            let arrows = col.querySelectorAll('.arrow');
            let preview = col.querySelector('.border-preview');
            let item = col.querySelector('.pattern-item');

            function getBorder() { return parseInt(col.dataset.border); }

            let isThin = col.dataset.thin === 'true';
            let total = isThin ? thinBorderImgs.length : borderImgs.length;

            function updatePreview(idx) {
                let colIndex = Array.from(document.querySelectorAll('.pattern-col')).indexOf(col);
                col.dataset.border = idx;
                if (preview) preview.src = isThin
                    ? 'thin-border/thinner-border' + (idx + 1) + '.png'
                    : 'border/border-' + (idx + 1) + '.png';
                if (item.classList.contains('selected')) {
                    selectedPatterns[colIndex] = isThin ? -(idx + 1) : idx;
                    p.redraw();
                }
            }

            arrows[0].addEventListener('click', function () {
                updatePreview((getBorder() + total - 1) % total);
            });
            arrows[1].addEventListener('click', function () {
                updatePreview((getBorder() + 1) % total);
            });

            item.addEventListener('click', function () {
                let colIndex = Array.from(document.querySelectorAll('.pattern-col')).indexOf(col);
                selectItem('.pattern-item', item);
                selectedPatterns[colIndex] = isThin ? -(getBorder() + 1) : getBorder();
                selectedPatternScales[colIndex] = parseFloat(col.dataset.scale) || 1.9;
                selectedCenter = isThin
                    ? thinBorderCenterColors[getBorder()] || null
                    : borderCenterColors[getBorder()] || null;
                p.redraw();
            });
        });

        document.querySelectorAll('.bug-item').forEach(function (el, i) {
            el.addEventListener('click', function () {
                selectItem('.bug-item', el);
                selectedBug = i;
                p.redraw();
            });
        });

        document.querySelectorAll('.flower-item').forEach(function (el, i) {
            el.addEventListener('click', function () {
                selectItem('.flower-item', el);
                selectedFlower = i;
                p.redraw();
            });
        });
    }

    function setupSwatches() {
        let swatches = Array.from(document.querySelectorAll('.swatch'));

        swatches.forEach(function (el, i) {
            el.addEventListener('click', function () {
                swatches.forEach(function (s) { s.classList.remove('selected'); });
                el.classList.add('selected');
                selectedSwatch = i;
                p.redraw();
            });
        });

        swatches[0].classList.add('selected');
    }

    function selectItem(selector, el) {
        document.querySelectorAll(selector).forEach(function (x) {
            x.classList.remove('selected');
        });
        el.classList.add('selected');
    }


    function drawCD() {
        let cx = p.width / 2;
        let cy = p.height / 2;
        let r = cdR;
        let theme = swatchThemes[selectedSwatch];

        p.fill(theme.fill[0], theme.fill[1], theme.fill[2]);
        p.noStroke();
        p.circle(cx, cy, r * 2);

        p.stroke(theme.stripe[0], theme.stripe[1], theme.stripe[2]);
        p.strokeWeight(1.5);
        if (layoutMode === 1 || layoutMode === 3) {
            for (let x = cx - r; x < cx + r; x += 3) {
                let dx = x - cx;
                let half = Math.sqrt(Math.max(0, r * r - dx * dx));
                p.line(x, cy - half, x, cy + half);
            }
        } else {
            for (let y = cy - r; y < cy + r; y += 3) {
                let dy = y - cy;
                let half = Math.sqrt(Math.max(0, r * r - dy * dy));
                p.line(cx - half, y, cx + half, y);
            }
        }

        if (selectedPatterns[1] !== null) drawPatternScaled(cx, cy, r, selectedPatterns[1], selectedPatternScales[1]);

        if (selectedBug !== null) {
            let bugRingR = (selectedBug !== null && selectedBug >= 20) ? r * 0.53 : r * 0.5;
            if (layoutMode === 3) {
                placeOnCD(cx, cy, bugRingR, 8, 0, drawBug, selectedBug);
            } else {
                let bugOffset = layoutMode === 1 ? 0 : p.QUARTER_PI;
                placeOnCD(cx, cy, bugRingR, 4, bugOffset, drawBug, selectedBug);
            }
        }

        if (selectedPatterns[0] !== null) drawPatternScaled(cx, cy, r, selectedPatterns[0], selectedPatternScales[0]);

        if (selectedFlower !== null && layoutMode !== 3) {
            let offset;
            if (layoutMode === 1) {
                offset = selectedBug !== null ? p.QUARTER_PI : 0;
            } else {
                offset = selectedBug !== null ? 0 : p.QUARTER_PI;
            }
            placeOnCD(cx, cy, r * 0.55, 4, offset, drawFlower, selectedFlower);
        }

        p.noFill();
        p.stroke(255, 255, 255);
        p.strokeWeight(3);
        p.circle(cx, cy, r * 2);

      
        if (layoutMode !== 3) {
            p.stroke(255, 255, 255);
            p.strokeWeight(2);
            p.circle(cx, cy, r * 0.35);

            p.fill(255, 255, 255);
            p.noStroke();
            p.circle(cx, cy, r * 0.3);

            let cr = r * 0.15;
            p.stroke(255, 255, 255);
            p.strokeWeight(1);
            for (let y = cy - cr; y < cy + cr; y += 2) {
                let dy = y - cy;
                let half = Math.sqrt(Math.max(0, cr * cr - dy * dy));
                p.line(cx - half, y, cx + half, y);
            }
        }

        if (layoutMode === 3 && selectedFlower !== null) {
            p.push();
            p.translate(cx, cy);
            p.scale(1);
            drawFlower(selectedFlower);
            p.pop();
        }
    }

    function placeOnCDFlat(cx, cy, ringR, count, angleOffset, drawFn, idx) {
        for (let i = 0; i < count; i++) {
            let angle = (p.TWO_PI / count) * i + angleOffset;
            let x = cx + p.cos(angle) * ringR;
            let y = cy + p.sin(angle) * ringR;
            p.push();
            p.translate(x, y);
            drawFn(idx);
            p.pop();
        }
    }

    function placeOnCD(cx, cy, ringR, count, angleOffset, drawFn, idx) {
        for (let i = 0; i < count; i++) {
            let angle = (p.TWO_PI / count) * i + angleOffset;
            let x = cx + p.cos(angle) * ringR;
            let y = cy + p.sin(angle) * ringR;
            p.push();
            p.translate(x, y);
            p.rotate(angle - p.HALF_PI);
            drawFn(idx);
            p.pop();
        }
    }


    let bugColors = [
        [255, 100, 130],
        [100, 190, 255],
        [100, 210, 130],
        [255, 185, 80]
    ];

    let flowerColors = [
        [255, 255, 255],
        [120, 160, 255],
        [255, 240, 100],
        [255, 160, 200]
    ];

    function drawBug(idx) {
        let s = cdR * (idx >= 20 && idx < 24 ? 1.1 : (typeof bugPage !== 'undefined' && bugPage >= 1 ? 0.7 : 0.99));
        let img = bugImages[idx];
        if (img && img.complete && img.naturalWidth > 0) {
            let ratio = img.naturalWidth / img.naturalHeight;
            let w, h;
            if (ratio >= 1) { w = s; h = s / ratio; }
            else             { h = s; w = s * ratio; }
            p.drawingContext.drawImage(img, -w / 2, -h / 2, w, h);
            return;
        }
        
        let c = bugColors[idx % bugColors.length];
        p.fill(c[0], c[1], c[2], 200);
        p.noStroke();
        p.ellipse(-s * 0.2, 0, s * 0.25, s * 0.5);
        p.ellipse(s * 0.2, 0, s * 0.25, s * 0.5);
        p.fill(c[0], c[1], c[2]);
        p.ellipse(0, 0, s * 0.22, s * 0.55);
        p.circle(0, -s * 0.32, s * 0.2);
    }

    function drawFlower(idx) {
        let s = cdR * 0.3;
        let img = flowerImages[idx];
        if (img && img.complete && img.naturalWidth > 0) {
            let ratio = img.naturalWidth / img.naturalHeight;
            let w = s * ratio;
            let h = s;
            p.drawingContext.drawImage(img, -w / 2, -h / 2, w, h);
            return;
        }
       
        let c = flowerColors[idx % flowerColors.length];
        p.fill(c[0], c[1], c[2], 210);
        p.noStroke();
        for (let i = 0; i < 5; i++) {
            let a = (p.TWO_PI / 5) * i;
            p.push();
            p.rotate(a);
            p.ellipse(0, -s * 0.38, s * 0.38, s * 0.65);
            p.pop();
        }
        p.fill(100, 210, 210);
        p.circle(0, 0, s * 0.38);
    }

    function drawPatternScaled(cx, cy, r, idx, scale) {
        let img = idx < 0 ? thinBorderImgs[(-idx) - 1] : borderImgs[idx];
        if (img && img.complete && img.naturalWidth > 0) {
            let size = r * scale;
            p.drawingContext.drawImage(img, cx - size / 2, cy - size / 2, size, size);
        }
    }

    p.windowResized = function () {
        let panel = document.getElementById('right-panel');
        p.resizeCanvas(panel.offsetWidth, panel.offsetHeight);
        cdR = Math.min(p.width, p.height) * 0.42;
        p.redraw();
    };
});
