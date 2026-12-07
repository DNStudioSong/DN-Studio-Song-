const orderNumber = '919879400109';
const songs = [
  ["Couple Love song", "love", "couple-love.mp3", "1:06", "सुनहरी धूप में साथ मुस्कुराता जोड़ा"],
  ["Couple love song 90s", "love", "couple-love-90s.mp3", "4:06", "बारिश में एक छतरी के नीचे खड़ा जोड़ा"],
  ["Son Birthday Wish", "birthday", "son-birthday.mp3?v=8d7f7d3", "2:24", "जन्मदिन के केक के पास पिता और बेटा"],
  ["Friend Birthday Wish", "birthday", "friend-birthday.mp3", "1:17", "केक के साथ जन्मदिन मनाते दो दोस्त"],
  ["Aniversary Song", "anniversary", "anniversary-new.mp3", "4:53", "मोमबत्ती की रोशनी में साथ बैठा विवाहित जोड़ा"],
  ["Aniversary Song 90s", "anniversary", "anniversary-retro.mp3", "6:22", "पुराना फ़ोटो ऐल्बम देखता जोड़ा"],
  ["Wedding song", "wedding", "wedding-entry.m4a", "1:43", "फूलों के बीच शादी में प्रवेश करते दूल्हा-दुल्हन"],
  ["Sagai song", "engagement", "sagai.m4a", "3:15", "सगाई की अंगूठी पहनाते हुए हाथ"],
  ["Family song", "family", "family-portrait.mp3", "3:04", "बगीचे में बच्चों के साथ हँसता परिवार"],
  ["Family song", "family", "family-home.m4a", "2:40", "रसोई में दादी के साथ रोटी बेलती पोती"],
  ["Love couple ringtone", "ring", "love-ringtone.mp3", "0:33", "मखमल पर रखे ईयरफ़ोन और चमेली के फूल"],
  ["Attitude Style Song", "attitude", "attitude.m4a", "1:11", "धूप में चश्मा पहने युवक का चित्र"]
];
const list = document.querySelector('#tracks');
const notice = document.querySelector('#notice');
const dialog = document.querySelector('#filmDialog');
const video = dialog.querySelector('video');
const filters = [...document.querySelectorAll('[data-filter]')];
const number = new Intl.NumberFormat('hi-IN-u-nu-deva');
let active = null;
function node(tag, className, content) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (content) el.textContent = content;
  return el;
}
function clock(seconds) {
  const s = Number.isFinite(seconds) ? Math.floor(seconds) : 0;
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}
function player(media, title, length) {
  const panel = node('div', 'play-panel');
  const play = node('button', '', '▶︎');
  const seek = node('input');
  const time = node('output');
  play.type = 'button';
  seek.type = 'range';
  seek.min = 0; seek.max = 100; seek.step = .1; seek.value = 0;
  seek.setAttribute('aria-label', title + ' में आगे या पीछे जाएँ');
  time.setAttribute('aria-live', 'off');
  media.controls = false;
  media.setAttribute('controlslist', 'nodownload');
  media.addEventListener('contextmenu', event => event.preventDefault());
  function refresh() {
    play.dataset.playing = String(!media.paused);
    play.setAttribute('aria-label', (media.paused ? 'चलाएँ' : 'रोकें') + ' · ' + title);
    const elapsed = clock(media.currentTime);
    const total = Number.isFinite(media.duration) ? clock(Math.round(media.duration)) : length;
    time.textContent = total ? elapsed + ' / ' + total : elapsed;
    if (media.duration > 0) seek.value = 100 * media.currentTime / media.duration;
    seek.setAttribute('aria-valuetext', time.textContent);
  }
  media.addEventListener('play', () => {
    if (active && active !== media) active.pause();
    active = media; notice.textContent = '';
  });
  media.addEventListener('error', () => { notice.textContent = 'ऑडियो या वीडियो लोड नहीं हो पाया। कृपया फिर से चलाएँ।'; });
  play.addEventListener('click', () => {
    if (!media.paused) { media.pause(); return; }
    if (media.error) media.load();
    media.play().catch(() => { notice.textContent = 'चलाने के लिए कृपया फिर से टैप करें।'; });
  });
  seek.addEventListener('input', () => {
    if (media.duration > 0) media.currentTime = media.duration * Number(seek.value) / 100;
  });
  ['timeupdate','loadedmetadata','pause','play','ended'].forEach(e => media.addEventListener(e, refresh));
  refresh(); panel.append(play, seek, time);
  return panel;
}
for (const [title, group, file, duration, description] of songs) {
  const row = node('article', 'track');
  row.dataset.category = group;
  const thumb = node('img', 'art');
  thumb.src = 'assets/' + file.split('?')[0].replace(/\.[^.]+$/, '.webp');
  thumb.alt = description;
  thumb.width = 516; thumb.height = 516; thumb.loading = 'lazy';
  const audio = node('audio');
  audio.hidden = true; audio.preload = 'none';
  audio.src = 'audio/' + file;
  const request = group === 'ring' ? 'नाम की रिंगटोन बनवानी है।' : 'नाम का गीत बनवाना है।';
  const message = 'नमस्ते DN Studio, मुझे अपने किसी ख़ास के ' + request + ' मुझे यह डेमो पसंद आया — ' + title + ' (' + duration + ')। कृपया कीमत और डिलीवरी का समय बताइए।';
  const order = node('a', 'order', 'WhatsApp पर ऑर्डर');
  order.setAttribute('aria-label', 'WhatsApp पर ऑर्डर · ' + title + ' (' + duration + ')');
  order.href = 'https://wa.me/' + orderNumber + '?text=' + encodeURIComponent(message);
  order.target = '_blank'; order.rel = 'noopener';
  const disc = node('div', 'disc');
  disc.append(thumb);
  audio.addEventListener('playing', () => row.classList.add('spinning'));
  for (const event of ['pause', 'waiting', 'ended', 'emptied', 'error']) {
    audio.addEventListener(event, () => row.classList.remove('spinning'));
  }
  row.append(node('h3', '', title), disc, audio, player(audio, title, duration), order);
  list.append(row);
}
const ringtoneCount = songs.filter(song => song[1] === 'ring').length;
const collectionCount = number.format(songs.length - ringtoneCount) + ' गीत और ' +
  number.format(ringtoneCount) + ' रिंगटोन';
function filterSongs(scroll) {
  const group = filters.find(a => a.dataset.filter === location.hash.slice(1))?.dataset.filter || 'all';
  let count = 0;
  for (const row of list.children) {
    row.hidden = group !== 'all' && row.dataset.category !== group;
    if (row.hidden) row.querySelector('audio').pause();
    else count++;
  }
  for (const f of filters) {
    if (f.dataset.filter === group) f.setAttribute('aria-current', 'true');
    else f.removeAttribute('aria-current');
  }
  document.querySelector('#count').textContent = group === 'all' ? collectionCount : number.format(count) + ' डेमो';
  if (scroll && (group !== 'all' || location.hash === '#songs')) document.querySelector('#songs').scrollIntoView();
}
window.addEventListener('hashchange', () => filterSongs(true));
filterSongs(Boolean(location.hash));
video.after(player(video, 'संगीत बॉक्स की झलक', ''));
document.querySelector('#watch').addEventListener('click', () => {
  if (active) active.pause();
  dialog.showModal(); video.currentTime = 0; video.play().catch(() => {});
});
document.querySelector('#closeFilm').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => video.pause());
const showcase = document.querySelector('#case');
const motionButton = document.querySelector('#motion');
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(paused) {
  showcase.classList.toggle('fallback-paused', paused);
  showcase.dataset.paused = String(paused);
  motionButton.setAttribute('aria-pressed',String(paused));
  motionButton.firstElementChild.textContent = paused ? '▷' : 'Ⅱ';
  motionButton.lastChild.textContent = paused ? ' गति चलाएँ' : ' गति रोकें';
  showcase.dispatchEvent(new Event('motionchange'));
}
setMotion(motionPreference.matches);
motionButton.addEventListener('click', () => setMotion(showcase.dataset.paused !== 'true'));
motionPreference.addEventListener('change', () => setMotion(motionPreference.matches));
