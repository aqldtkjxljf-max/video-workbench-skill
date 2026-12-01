window.TemplateEngine = class TemplateEngine {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.config = JSON.parse(JSON.stringify(config));
    this.setRatio(this.config.ratio || '16:9');
  }

  setRatio(ratio) {
    this.config.ratio = ratio;
    const sizes = { '16:9': [1920, 1080], '9:16': [1080, 1920], '1:1': [1080, 1080] };
    const [width, height] = sizes[ratio] || sizes['16:9'];
    if (this.canvas.width !== width) this.canvas.width = width;
    if (this.canvas.height !== height) this.canvas.height = height;
    this.canvas.style.aspectRatio = `${width}/${height}`;
  }

  getDuration(config = this.config) {
    return config.scenes.reduce((sum, scene) => sum + Number(scene.duration || 0), 0);
  }

  getSceneAt(time) {
    let start = 0;
    for (let index = 0; index < this.config.scenes.length; index += 1) {
      const scene = this.config.scenes[index];
      const end = start + Number(scene.duration);
      if (time < end || index === this.config.scenes.length - 1) {
        return { scene, index, start, local: Math.max(0, Math.min(time - start, scene.duration)) };
      }
      start = end;
    }
    return null;
  }

  clamp(value, min = 0, max = 1) { return Math.max(min, Math.min(max, value)); }
  easeOut(value) { return 1 - Math.pow(1 - this.clamp(value), 3); }
  easeBack(value) {
    const x = this.clamp(value);
    const c1 = 1.35;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  render(time) {
    const ctx = this.ctx;
    const width = this.canvas.width;
    const height = this.canvas.height;
    ctx.clearRect(0, 0, width, height);
    this.drawBackground();
    const current = this.getSceneAt(time);
    if (current) this.drawScene(current.scene, current.local);
  }

  drawBackground() {
    const { ctx, canvas } = this;
    const width = canvas.width;
    const height = canvas.height;
    const config = this.config;
    ctx.fillStyle = config.background || '#080a09';
    ctx.fillRect(0, 0, width, height);

    if (config.texture !== false) {
      const grid = Math.max(44, Math.round(width / 25));
      ctx.save();
      ctx.strokeStyle = 'rgba(230,240,235,0.045)';
      ctx.lineWidth = Math.max(1, width / 1920);
      ctx.beginPath();
      for (let x = 0; x <= width; x += grid) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = 0; y <= height; y += grid) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(230,240,235,0.022)';
      ctx.beginPath();
      for (let x = Math.round(grid / 2); x <= width; x += grid) { ctx.moveTo(x, 0); ctx.lineTo(x, height); }
      for (let y = Math.round(grid / 2); y <= height; y += grid) { ctx.moveTo(0, y); ctx.lineTo(width, y); }
      ctx.stroke();
      ctx.restore();

      ctx.save();
      for (let i = 0; i < 260; i += 1) {
        const x = ((i * 7919) % 10007) / 10007 * width;
        const y = ((i * 1543 + 317) % 9011) / 9011 * height;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.08)';
        ctx.fillRect(x, y, 1.5, 1.5);
      }
      ctx.restore();
    }

    const vignette = ctx.createRadialGradient(width / 2, height / 2, height * 0.1, width / 2, height / 2, Math.max(width, height) * 0.67);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.48)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, width, height);

    const inset = Math.round(width * 0.018);
    ctx.save();
    ctx.strokeStyle = 'rgba(235,239,234,0.2)';
    ctx.lineWidth = Math.max(2, width * 0.002);
    ctx.beginPath();
    ctx.roundRect(inset, inset, width - inset * 2, height - inset * 2, width * 0.009);
    ctx.stroke();
    ctx.restore();
  }

  drawScene(scene, local) {
    const { ctx, canvas } = this;
    const width = canvas.width;
    const height = canvas.height;
    const config = this.config;
    const duration = Number(scene.duration);
    const exitAlpha = this.clamp((duration - local) / 0.24);
    const size = Number(scene.fontSize || config.fontSize || 100) * (width / 1920);
    const options = {
      color: scene.textColor || config.textColor || '#f5f3ed',
      accent: scene.accent || config.accent || '#d8ff3e',
      accentText: scene.accentText || '',
      weight: Number(scene.fontWeight || config.fontWeight || 800),
      motion: scene.motion || 'rise',
      speed: Number(scene.speed || 1),
      gradient: Boolean(scene.gradient),
    };
    const lines = String(scene.text || '你的标题').split('\n').filter(Boolean);
    ctx.save();
    ctx.globalAlpha = exitAlpha;

    if (scene.layout === 'orbit') {
      this.drawOrbitScene(scene, local, lines[0] || '关键词', size, options);
    } else if (scene.layout === 'left') {
      const lineHeight = size * 1.22;
      const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, index) => {
        this.drawAnimatedText(line, width * 0.14, startY + index * lineHeight, size * (index === 0 ? 1.05 : 0.86), { ...options, align: 'left' }, local - index * 0.12);
      });
    } else if (scene.layout === 'kinetic') {
      const lineHeight = size * 1.14;
      const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
      const offsets = [-0.07, 0.055, -0.025, 0.08];
      lines.forEach((line, index) => {
        const scale = [0.7, 1.16, 0.82, 0.68][index % 4];
        this.drawAnimatedText(line, width * (0.5 + offsets[index % 4]), startY + index * lineHeight, size * scale, options, local - index * 0.13);
      });
    } else {
      const lineHeight = size * 1.24;
      const startY = height / 2 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((line, index) => {
        this.drawAnimatedText(line, width / 2, startY + index * lineHeight, size * (index === 0 ? 1 : 0.82), options, local - index * 0.12);
      });
    }
    ctx.restore();
  }

  drawOrbitScene(scene, local, mainText, size, options) {
    const { ctx, canvas } = this;
    const width = canvas.width;
    const height = canvas.height;
    const portrait = height > width;
    const mainSize = size * 1.34;
    this.drawAnimatedText(mainText, width / 2, height / 2, mainSize, { ...options, gradient: true }, local);
    const words = scene.orbitWords || ['Token', 'RAG', 'Context', 'Agent', 'Prompt', 'MCP', 'Workflow', 'Tool'];
    const positions = portrait ? [
      [0.2, 0.39], [0.28, 0.3], [0.72, 0.29], [0.73, 0.64], [0.78, 0.54], [0.27, 0.7], [0.56, 0.72], [0.48, 0.23],
    ] : [
      [0.18, 0.55], [0.29, 0.32], [0.76, 0.28], [0.72, 0.63], [0.82, 0.49], [0.29, 0.75], [0.56, 0.75], [0.49, 0.17],
    ];
    words.forEach((word, index) => {
      const [px, py] = positions[index % positions.length];
      const labelOptions = { ...options, gradient: false, accentText: '', color: index % 3 === 0 && scene.colorful ? options.accent : options.color };
      this.drawAnimatedText(word, width * px, height * py, size * 0.34, labelOptions, local - 0.35 - index * 0.15);
    });
    if (local > 0.8) {
      const p = this.easeOut((local - 0.8) / 0.8);
      ctx.save();
      ctx.globalAlpha *= 0.34 * p;
      ctx.strokeStyle = options.accent;
      ctx.lineWidth = Math.max(2, width * 0.0016);
      ctx.font = `${options.weight} ${mainSize}px "Arial", "Noto Sans SC", "Microsoft YaHei", sans-serif`;
      const textWidth = ctx.measureText(mainText).width;
      const radiusX = textWidth * 0.62 + size * 0.16;
      const radiusY = mainSize * 0.78;
      ctx.beginPath();
      ctx.ellipse(width / 2, height / 2 + mainSize * 0.04, radiusX, radiusY, -0.06, -0.45, -0.45 + Math.PI * 1.9 * p);
      ctx.stroke();
      this.drawStar(width / 2 + radiusX * 0.86, height / 2 - radiusY * 1.02, size * 0.11, options.accent, p);
      ctx.restore();
    }
  }

  drawStar(x, y, radius, color, progress) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(progress * 0.4);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const angle = -Math.PI / 2 + i * Math.PI / 4;
      const r = i % 2 === 0 ? radius : radius * 0.28;
      const px = Math.cos(angle) * r;
      const py = Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  drawAnimatedText(text, x, y, size, options, local) {
    const ctx = this.ctx;
    const motion = options.motion || 'rise';
    const speed = options.speed || 1;
    const chars = Array.from(text);
    const font = `${options.weight || 800} ${size}px "Arial", "Noto Sans SC", "Microsoft YaHei", sans-serif`;
    ctx.save();
    ctx.font = font;
    ctx.textBaseline = 'middle';
    const widths = chars.map((char) => ctx.measureText(char).width);
    const totalWidth = widths.reduce((sum, value) => sum + value, 0);
    let cursor = options.align === 'left' ? x : x - totalWidth / 2;
    const accentRange = options.accentText ? text.indexOf(options.accentText) : -1;
    const gradient = ctx.createLinearGradient(cursor, y - size / 2, cursor + totalWidth, y + size / 2);
    gradient.addColorStop(0, options.accent || '#d8ff3e');
    gradient.addColorStop(0.55, '#ffdf72');
    gradient.addColorStop(1, '#ff7048');

    chars.forEach((char, index) => {
      const delay = index * (motion === 'type' ? 0.065 : 0.032);
      const raw = this.clamp((local * speed - delay) / (motion === 'type' ? 0.08 : 0.62));
      const p = motion === 'zoom' ? this.easeBack(raw) : this.easeOut(raw);
      const charX = cursor + widths[index] / 2;
      const isAccent = accentRange >= 0 && index >= accentRange && index < accentRange + options.accentText.length;
      ctx.save();
      ctx.globalAlpha *= motion === 'type' ? (raw > 0 ? 1 : 0) : this.clamp(raw * 1.5);
      ctx.translate(charX, y);
      if (motion === 'rise') ctx.translate(0, (1 - p) * size * 0.62);
      if (motion === 'zoom') ctx.scale(Math.max(0.01, 0.55 + p * 0.45), Math.max(0.01, 0.55 + p * 0.45));
      if (motion === 'mask') {
        ctx.beginPath();
        ctx.rect(-widths[index] / 2, -size * 0.65, widths[index] * this.clamp(raw * 1.4), size * 1.3);
        ctx.clip();
      }
      ctx.font = font;
      ctx.textAlign = 'center';
      ctx.fillStyle = options.gradient ? gradient : (isAccent ? options.accent : options.color);
      if (isAccent || options.gradient) {
        ctx.shadowColor = options.accent;
        ctx.shadowBlur = size * 0.11 * raw;
      }
      ctx.fillText(char, 0, 0);
      if (options.strokeAccent && isAccent) {
        ctx.shadowBlur = 0;
        ctx.strokeStyle = options.accent;
        ctx.lineWidth = Math.max(1, size * 0.018);
        ctx.strokeText(char, 0, 0);
      }
      ctx.restore();
      cursor += widths[index];
    });
    if (motion === 'type' && local * speed < chars.length * 0.065 + 0.2) {
      ctx.fillStyle = options.accent;
      ctx.globalAlpha *= 0.8;
      ctx.fillRect(cursor + size * 0.06, y - size * 0.42, size * 0.045, size * 0.84);
    }
    ctx.restore();
  }
}
