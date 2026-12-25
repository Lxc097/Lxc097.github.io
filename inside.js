(() => {
  const panel = document.getElementById('inside');
  const labels = {
    about: ['关于我', 'PROFILE'],
    cfd: ['流体仿真', 'STAR-CCM+'],
    cad: ['三维建模', 'CATIA'],
    photos: ['摄影', 'PHOTO ALBUM'],
    work: ['工程作品', 'CAD / CFD']
  };
  const album = typeof photos === 'undefined' ? [] : photos;
  const html = value => String(value ?? '').replace(/[&<>"']/g, c =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
  const number = n => String(n).padStart(2,'0');
  const pixel = content => `<svg class="sprite" viewBox="0 0 54 38" shape-rendering="crispEdges" aria-hidden="true" fill="#232621">${content}</svg>`;

  const film = pixel(`
    <path fill="#d6d1c3" d="M4 34h45v2H4z"/>
    <path d="M12 3h9v3h6v2h2v5h18v3h3v12H29v4h-2v2H6v-2H4V8h2V6h6z"/>
    <path fill="#aa7b50" d="M29 15h16v3h3v8H29z"/>
    <path fill="#f25422" d="M6 10h21v19H6z"/>
    <path fill="#ff9166" d="M8 10h3v19H8z"/>
    <path fill="#b73619" d="M22 10h5v19h-5z"/>
    <path fill="#fff3d0" d="M6 18h21v8H6z"/>
    <path d="M10 20h2v4h-2zm3 0h4v4h-4zm5 0h1v4h-1zm2 0h3v4h-3zm11-1h7v4h-7zm8 0h7v4h-7z"/>
    <path fill="#f6f3e9" d="M31 16h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zM31 24h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2zm4 0h2v2h-2z"/>
    <path fill="#898777" d="M14 4h4v2h-4zM8 7h7v1H8zm0 24h10v1H8z"/>
    <path fill="#f25422" d="M37 3h2v3h3v2h-3v3h-2V8h-3V6h3zm9 5h2v2h-2z"/>`);
  const computer = pixel(`
    <path fill="#d6d1c3" d="M4 34h46v2H4z"/>
    <path d="M9 3h29v2h2v19h-2v2h-3v2h4v2h2v4H6v-4h2v-2h4v-2H9v-2H7V5h2z"/>
    <path fill="#c3c1b0" d="M9 5h29v19H9zm1 25h27v2H10z"/>
    <path fill="#fbf7e7" d="M9 5h25v18H9z"/>
    <path d="M12 7h19v1h1v12h-1v1H12v-1h-1V8h1zm22 2h2v6h-2zM42 31h1v-2h5v2h1v3h-7z"/>
    <path fill="#ff8958" d="M17 11h2v4h-2zm7 0h2v4h-2zm-6 5h2v1h3v-1h2v1h-1v1h-5v-1h-1zm16 4h2v2h-2z"/>
    <path fill="none" stroke="#232621" d="M40 21h6v8M13 31h2m2 0h2m2 0h6m2 0h2m2 0h2"/>`);

  // Illustrations and copy for the three supplied examples, never measured results.
  const samples = {
    airfoil: ['翼型绕流', '看气流经过机翼剖面时，流线在什么地方变密，又在哪里分开。',
      `<g fill="none" stroke="currentColor" stroke-width="1.2">${Array.from({length:12}, (_,i) => {
        const y = 20 + i * 12;
        const bend = i < 6 ? -i * 8 : (12-i)*5;
        return `<path d="M8 ${y} C80 ${y} 62 ${y+bend} 144 ${y+bend} S250 ${y} 352 ${y}"/>`;
      }).join('')}</g>
      <path d="M80 82C83 51 156 46 296 85C175 84 86 110 80 82Z" stroke="currentColor" stroke-width="2" fill="#f25422"/>`],
    duct: ['弯管内流', '流体在管内转两个弯。对比入口和出口的压力，可以了解这段管道的压力损失。',
      `<g stroke="currentColor" fill="none"><path d="M22 130H90Q130 130 130 90V70Q130 30 170 30H332" stroke-width="46"/>
      <path d="M22 130H90Q130 130 130 90V70Q130 30 170 30H332" stroke="#eee9da" stroke-width="41"/>
      ${[-11,0,11].map(y=>`<path stroke-width="2" d="M22 ${130+y}H90Q${130+y} ${130+y} ${130+y} 90V70Q${130+y} ${30+y} 170 ${30+y}H323"/>`).join('')}</g>
      <path fill="#f25422" d="M70 123l14 7-14 7zM230 23l14 7-14 7zM309 23l14 7-14 7z"/>`],
    assembly: ['支座装配', '支座、轴套和插销共用一条轴线。把它们沿轴线拉开，就能看清各自的位置。',
      `<g stroke="currentColor" stroke-width="2" stroke-linejoin="round">
      <path d="M55 104l70-33 84 34-70 39-84-38v12l84 38 70-39v-12" fill="#bdb7a9"/>
      <path d="M55 104l70-33 84 34-70 39zM139 144v12" fill="#fbf9ef"/>
      <path d="M94 98V54C94 9 152 20 152 69v55z" fill="#ff7449"/>
      <path d="M106 31l20-10C151 7 172 35 172 59v55l-20 10V69C152 35 124 17 106 31Z" fill="#d94315"/>
      <ellipse cx="124" cy="67" rx="15" ry="20" transform="rotate(-23 124 67)"/>
      <path fill="#c4c1b4" d="M192 24l24-10c21-8 33 29 17 36l-24 10z"/>
      <ellipse cx="200" cy="42" rx="14" ry="20" fill="#fffbef" transform="rotate(-23 200 42)"/>
      <ellipse cx="200" cy="42" rx="7" ry="10" transform="rotate(-23 200 42)"/>
      <path d="M264 14l35-11c12-2 15 13 7 16l-35 11z" fill="#bdb7a9"/>
      <ellipse cx="267" cy="22" rx="6" ry="9" fill="#fffbef" transform="rotate(-23 267 22)"/>
      <path stroke-dasharray="5 4" stroke-width="1" d="M45 93L330 0"/></g>`]
  };
  const example = p => p.sample && samples[p.id];
  const title = p => example(p)?.[0] || p.title;
  function project(p) {
    const sample = example(p);
    const art = p.image ? `<img src="${html(p.image)}" alt="${html(title(p))}">` :
      sample ? `<svg viewBox="0 0 360 164" aria-label="${html(title(p))}示意图" role="img">${sample[2]}</svg>` : '';
    return `<article>
      ${art ? `<figure>${art}</figure>` : ''}
      <small>${p.sample ? '示例 · ' : ''}${html(p.tool)}　/　${(p.tags || []).map(html).join(' · ')}</small>
      <h3>${html(title(p))}</h3><p>${html(sample?.[1] || p.description)}</p>
      ${sample ? '' : (p.sections || []).map(([head,body]) =>
        `<h4>${html(head)}</h4><p>${html(body)}</p>`).join('')}
    </article>`;
  }
  let collection, current;
  function switchProject(index) {
    panel.querySelectorAll('[data-project]').forEach((button,i) =>
      button.setAttribute('aria-pressed', String(i === index)));
    panel.querySelector('.drawing').innerHTML = project(collection[index]);
  }
  function showPhoto(index) {
    current = (index + album.length) % album.length;
    const viewer = panel.querySelector('.print');
    const opened = !viewer.hidden;
    viewer.hidden = false;
    panel.querySelector('.roll').hidden = true;
    viewer.querySelector('img').src = album[current];
    viewer.querySelector('img').alt = '摄影作品 ' + (current + 1);
    viewer.querySelector('small').textContent = number(current+1) + ' / ' + number(album.length);
    if (!opened) viewer.querySelector('button').focus();
  }
  function photoPage() {
    if (!album.length) return `<div class="empty">${film}<p>第一卷还没洗出来。</p></div>`;
    return `<div class="roll">${album.map((url,i) => `
      <button data-frame="${i}" aria-label="放大第 ${i+1} 张照片"><img alt="" loading="lazy" src="${html(url)}"></button>`).join('')}
      </div><div class="print" hidden><img alt=""><div class="playback">
      <button data-roll>缩略图</button><small aria-live="polite"></small>
      ${album.length > 1 ? '<button data-step="-1" aria-label="上一张">←</button><button data-step="1" aria-label="下一张">→</button>' : ''}
      </div></div>`;
  }
  panel.addEventListener('click', event => {
    const target = event.target.closest('button');
    if (!target) return;
    const data = target.dataset;
    if ('project' in data) switchProject(Number(data.project));
    if ('frame' in data) showPhoto(Number(data.frame));
    if ('step' in data) showPhoto(current + Number(data.step));
    if ('roll' in data) {
      panel.querySelector('.roll').hidden = false;
      panel.querySelector('.print').hidden = true;
      panel.querySelector(`[data-frame="${current}"]`).focus();
    }
  });
  panel.addEventListener('keydown', event => {
    if (!panel.querySelector('.print:not([hidden])')) return;
    if (event.key === 'ArrowLeft') showPhoto(current-1);
    if (event.key === 'ArrowRight') showPhoto(current+1);
  });
  window.renderInside = key => {
    const [heading, label] = labels[key];
    let body;
    if (key === 'about') {
      body = `<div class="profile">${computer}<div><h3>你好，我是 LiXinchen。</h3>
        <p>我用 CATIA 画模型，用 STAR-CCM+ 做流体仿真。出门时偶尔也带上相机。</p>
        <a href="https://github.com/Lxc097">GitHub / Lxc097 ↗</a></div></div>`;
    } else if (key === 'photos') {
      body = photoPage();
    } else {
      collection = (window.portfolioProjects || []).filter(p => key === 'work' || p.category === key);
      const picker = collection.length < 2 ? '' : `<div class="picker" role="group" aria-label="选择项目">${collection.map((p,i) =>
        `<button data-project="${i}">${number(i+1)}　${html(title(p))}</button>`).join('')}</div>`;
      body = picker + '<div class="drawing" aria-live="polite">暂无作品。</div>';
    }
    panel.innerHTML = `<div class="book">
      <div class="mast"><h2 id="inside-title">${heading}</h2><small>${label}</small>
        <button data-exit autofocus aria-label="关闭并返回首页">×</button>
      </div><div class="paper">${body}</div></div>`;
    if (panel.querySelector('.drawing') && collection.length) switchProject(0);
  };
})();
