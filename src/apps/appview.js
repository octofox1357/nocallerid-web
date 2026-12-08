// 장면이 있을 때만 내용이 있는 앱(음성사서함·사진·인터넷·HomeEye).
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { sceneFor, sceneLines, sceneChoices } from './scene.js';

export function sceneApp(ctx, id) {
  return {
    render() {
      const view = $(id), body = view.querySelector('.body'), n = sceneFor(ctx, id);
      view.querySelector('.bar b').textContent = t(`app.${id}`);
      body.innerHTML = '';
      if (!n) { body.append(el('p', 'hint', t('stub.body'))); return; }
      sceneLines(body, n);
      sceneChoices(ctx, body, n);
      body.scrollTop = 0;
    },
  };
}
