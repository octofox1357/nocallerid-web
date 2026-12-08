// 사진 앱: 격자, 크게 보기, 사진 정보. 격자에는 날짜를 넣지 않는다(촬영일이 비밀번호 단서).
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { sceneLines, sceneChoices, pick } from './scene.js';

const picture = (img, name) => {
  const i = el('img');
  i.src = `assets/img/photos/${img}.jpg`;
  i.alt = name;
  return i;
};

function lightbox(item) {
  const box = el('div', 'lightbox');
  box.append(picture(item.img, t(item.k)), el('p', '', t(item.k)), el('small', '', t('photos.close')));
  box.onclick = () => box.remove();
  $('photos').append(box);
}

export function renderPhotos(ctx, w, n) {
  $('photos').querySelectorAll('.lightbox').forEach(e => e.remove());
  const { photo, grid } = n.app;
  if (photo) {
    const big = el('button', 'photo-big');
    big.append(picture(photo.img, t(photo.k)));
    big.onclick = () => lightbox(photo);
    w.append(big);
  }
  sceneLines(w, n);
  if (grid) {
    const choices = ctx.game.visibleChoices(n);
    const g = el('div', 'grid3');
    grid.forEach(item => {
      const c = item.to && choices.find(x => x.to === item.to);
      const b = el('button', c ? 'tile pickable' : 'tile');
      b.append(picture(item.img, t(item.k)), el('span', '', t(c ? c.k : item.k)));
      b.onclick = c ? pick(ctx, c) : () => lightbox(item);
      g.append(b);
    });
    w.append(g);
  }
  sceneChoices(ctx, w, n);
  // "최근 삭제된 항목" 같은 폴더 행에는 휴지통 아이콘
  if (!grid && !photo) w.querySelectorAll('.rc.row').forEach(r => r.prepend(icon('trash', 'lead')));
}
