// ink 대본(story/<lang>/epN.ink)을 읽어 장면의 lines·choices 를 채운다. 브라우저와 검사 도구가 함께 쓴다.
// 대본 쓰는 법은 docs/INK.md.
import { Compiler } from '../vendor/inkjs/ink-full.mjs';

const ON = ['say', 'tap', 'auto', 'leave', 'linger', 'silent', 'watch'];     // 값 없는 태그
const WORD = ['open', 'toggle', 'code', 'thread', 'reply', 'once'];          // 값 하나
const MANY = ['f', 'need', 'not', 'except'];                                 // 쉼표로 여럿
const HANGUP = { hangup: 'name', dur: 'dur', label: 'label' };               // 통화 종료 화면
const KINDS = ['narr', 'sound', 'caption'];
const SPEAKER = /^([a-z][a-z0-9]*):\s+(.*)$/;

const split = tag => {
  const i = tag.indexOf(':');
  return i < 0 ? [tag.trim(), null] : [tag.slice(0, i).trim(), tag.slice(i + 1).trim()];
};
const list = v => v.split(',').map(x => x.trim()).filter(Boolean);

function compile(source, name) {
  // 장면은 불러올 때 한 번 읽는다. ink 의 변수·조건은 그때 값으로 굳으므로 쓰지 못하게 막는다.
  const code = source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  if (/[{}]|^\s*(~|VAR\s|CONST\s)/m.test(code)) throw new Error(`${name}: ink 의 {조건}·변수는 쓰지 않는다. # need: / # not: 태그를 쓴다`);
  const compiler = new Compiler(source, { countAllVisits: true, errorHandler: () => {} });
  let story = null;
  try { story = compiler.Compile(); } catch {}
  if (!story || compiler.errors.length) throw new Error(`${name} 대본 오류\n${compiler.errors.join('\n')}`);
  return story;
}

function lineOf(text, tags, at, key) {
  const line = { kind: 'narr' };
  const said = text.match(SPEAKER);
  if (said) Object.assign(line, { kind: 'say', who: said[1] });
  line.k = key(said ? said[2] : text);
  for (const tag of tags) {
    const [name, value] = split(tag);
    if (KINDS.includes(name) && value === null) line.kind = name;
    else if (name === 'voice') line.v = value;
    else if (name === 'sfx') line.sfx = value;
    else if (name === 'need' || name === 'not') line[name] = list(value);
    else throw new Error(`${at}: 줄에 쓸 수 없는 태그 # ${tag}`);
  }
  return line;
}

// 선택지 안의 -> 목적지를 찾는다
function targetOf(story, choice, at) {
  const flat = o => (o?.content ? o.content.flatMap(flat) : [o]);
  const parts = flat(story.ContentAtPath(choice.targetPath).container);
  if (parts.some(o => typeof o?.value === 'string' && o.value.trim())) throw new Error(`${at}: 선택지 "${choice.text}" 아래에는 줄을 두지 않는다. 다음 장면에 쓴다`);
  const to = parts.find(o => o?.targetPathString)?.targetPathString;
  if (!to || to.includes('.')) throw new Error(`${at}: 선택지 "${choice.text}" 는 -> 장면 으로 끝나야 한다`);
  return to;
}

function choiceOf(story, choice, at, key) {
  const c = { k: key(choice.text), to: targetOf(story, choice, at) };
  for (const tag of choice.tags || []) {
    const [name, value] = split(tag);
    if (ON.includes(name) && value === null) c[name] = true;
    else if (WORD.includes(name) && value) c[name] = value;
    else if (MANY.includes(name) && value) c[name] = list(value);
    else if (name in HANGUP && value) (c.hangup ||= {})[HANGUP[name]] = value;
    else throw new Error(`${at}: 선택지에 쓸 수 없는 태그 # ${tag}`);
  }
  return c;
}

// episode(data/epN.json)의 장면에 대본을 끼워 넣고, 새 문구(key → 글)를 돌려준다.
export function addScript(episode, source) {
  const name = `${episode.id}.ink`;
  const story = compile(source, name);
  const text = {};
  const key = s => { const k = 'ink:' + s; text[k] = s; return k; };   // 글이 같으면 같은 key: 순서를 바꿔도 저장이 어긋나지 않는다
  const knots = [...story.mainContentContainer.namedContent.keys()].filter(id => id !== 'global decl');
  for (const id of knots) {
    const at = `${name} === ${id} ===`;
    const node = episode.nodes[id];
    if (!node) throw new Error(`${at}: data/${episode.id}.json 에 이 장면이 없다`);
    story.ResetState();
    story.ChoosePathString(id);
    const lines = [];
    while (story.canContinue) {
      const s = story.Continue().trim();
      if (s) lines.push(lineOf(s, story.currentTags || [], at, key));
    }
    const wandered = knots.find(other => other !== id && story.state.VisitCountAtPathString(other) > 0);
    if (wandered) throw new Error(`${at}: 선택지 없이 ${wandered} 로 넘어간다. 장면은 선택지나 -> DONE 으로 끝낸다`);
    if (lines.length) node.lines = lines;
    const choices = story.currentChoices.map(c => choiceOf(story, c, at, key));
    if (choices.length) node.choices = choices;
  }
  return text;
}
