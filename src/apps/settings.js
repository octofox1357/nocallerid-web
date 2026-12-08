// 설정 앱, 그리고 아직 내용이 없는 앱의 빈 화면.
import { $, el } from '../phone/dom.js';
import { t } from '../i18n/i18n.js';
import { sceneFor, sceneLines, sceneChoices } from './scene.js';

export function settingsApp(ctx) {
  return {
    render() {
      $('stT').textContent = t('app.settings');
      const w = $('stBody');
      w.innerHTML = '';
      const scene = sceneFor(ctx, 'settings');
      if (scene) { sceneLines(w, scene); sceneChoices(ctx, w, scene); }
      const b = el('button', 'btn', t('settings.restart'));
      b.onclick = ctx.restart;
      w.append(el('p', 'hint', t('settings.hint')), b);
    },
  };
}

export function stubApp(ctx) {
  return {
    render() {
      $('stubT').textContent = ctx.state.stubName;
      $('stubBody').innerHTML = '';
      $('stubBody').append(el('p', 'hint', t('stub.body')));
    },
  };
}
