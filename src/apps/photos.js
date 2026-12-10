// 사진 앱: 최근 항목과 최근 삭제된 항목. 날짜·장소는 크게 열어야 보인다(촬영일이 비밀번호 단서).
import { $, el, backButton } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { dateLabel, hm } from '../phone/clock.js';
import { sendable, photoImg } from '../phone/share.js';

export function photosApp(ctx) {
  const { game, state } = ctx;
  const closeBox = () => $('photos').querySelector('.lightbox')?.remove();

  function lightbox(p) {
    closeBox();
    const box = el('div', 'lightbox');
    const d = new Date(p.at);
    box.append(photoImg(p), el('p', '', `${d.getFullYear()}. ${dateLabel(p.at)} ${hm(p.at)}`), el('p', '', t(p.k)));
    if (p.note) box.append(el('p', 'memo', t(p.note)));
    box.append(el('small', '', t('photos.close')));
    box.onclick = closeBox;
    sendable(ctx, box, p.id);
    $('photos').append(box);
    ctx.opened(p.id);
  }
  function grid(list) {
    const g = el('div', 'grid3');
    list.forEach(p => {
      const b = el('button', 'tile');
      b.append(photoImg(p));
      b.onclick = () => lightbox(p);
      g.append(sendable(ctx, b, p.id));
    });
    return g;
  }
  function render() {
    closeBox();
    $('photos').querySelector('.bar b').textContent = t('app.photos');
    const w = $('photos').querySelector('.body');
    const all = game.list('photos');
    // 플레이 중에 지워진 사진(trashed)은 맨 앞에: 알림을 누르면 바로 보여야 한다
    const deleted = all.filter(p => p.deleted).sort((a, b) => !!b.trashed - !!a.trashed);
    if (state.album === 'deleted') {
      const back = backButton(t('photos.back'));
      back.onclick = () => { state.album = null; render(); };
      w.replaceChildren(back, grid(deleted));
      return;
    }
    const row = el('button', 'rc row');
    row.append(icon('trash', 'lead'), el('span', 'grow', t('photos.deleted')), el('small', '', deleted.length), icon('chevron', 'chev'));
    row.onclick = () => { state.album = 'deleted'; render(); };
    w.replaceChildren(el('p', 'sgroup-t', t('photos.recent')), grid(all.filter(p => !p.deleted)), row);
  }
  return {
    render,
    back() {
      if ($('photos').querySelector('.lightbox')) { closeBox(); return true; }
      if (!state.album) return false;
      state.album = null;
      render();
      return true;
    },
  };
}
