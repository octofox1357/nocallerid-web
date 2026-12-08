// 장면이 있을 때만 내용이 있는 앱(음성사서함·사진·인터넷·HomeEye)과 빈 앱 화면.
import { $, el } from '../phone/dom.js';
import { icon } from '../phone/icons.js';
import { t } from '../i18n/i18n.js';
import { sceneFor } from './scene.js';
import { renderVmail } from './vmail.js';
import { renderPhotos } from './photos.js';
import { renderWeb } from './web.js';
import { renderHomeEye } from './homeeye.js';

const RENDER = { vmail: renderVmail, photos: renderPhotos, web: renderWeb, homeeye: renderHomeEye };

const emptyState = id => {
  const e = el('div', 'empty');
  e.append(icon(id), el('p', '', t('empty.' + id)));
  return e;
};

export function sceneApp(ctx, id) {
  return {
    render() {
      const view = $(id), body = view.querySelector('.body'), n = sceneFor(ctx, id);
      view.querySelector('.bar b').textContent = t(`app.${id}`);
      body.innerHTML = '';
      view.querySelectorAll('.lightbox').forEach(e => e.remove());
      if (!n) { body.append(emptyState(id)); return; }
      RENDER[id](ctx, body, n);
      body.scrollTop = 0;
    },
  };
}

export function stubApp(ctx) {
  return {
    render() {
      const id = ctx.state.stubApp;
      $('stubT').textContent = t('app.' + id);
      $('stubBody').replaceChildren(emptyState(id));
    },
  };
}
