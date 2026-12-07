const orderNumber = '919879400109';
const groups = {
  love: [[5,'प्रेम गीत · १','2:11'],[6,'प्रेम गीत · २','4:06'],[7,'प्रेम गीत · ३','2:29'],[8,'प्रेम गीत · ४','1:06']],
  anniversary: [[1,'हमारी सालगिरह का गीत','5:28']],
  birthday: [[2,'जीवनसाथी के लिए · १','5:04'],[3,'जीवनसाथी के लिए · २','4:59'],[4,'जीवनसाथी के लिए · ३','5:57'],[9,'बेटे के जन्मदिन का गीत','2:24']],
  ring: [[0,'प्रेम गीत की रिंगटोन','0:25']]
};
const box = document.querySelector('#box');
const giftButton = document.querySelector('#openGift');
const film = document.querySelector('#filmDialog');
const video = film.querySelector('video');
const tracks = document.querySelector('#tracks');
const letters = [...document.querySelectorAll('.letter')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active;
let openTimer;
function openBox() {
  box.classList.add('opened');
  box.setAttribute('aria-expanded','true');
  box.setAttribute('aria-label','गीतों का संग्रह देखें');
  giftButton.textContent = 'गीतों का संग्रह देखें';
  clearTimeout(openTimer);
  openTimer = setTimeout(() => {
    letters[0].focus({preventScroll:true});
    document.querySelector('#collection').scrollIntoView();
  },reduced.matches ? 0 : 850);
}
giftButton.addEventListener('click',openBox);
box.addEventListener('click',openBox);
box.addEventListener('pointermove',event => {
  if(reduced.matches || event.pointerType === 'touch') return;
  const r = box.getBoundingClientRect();
  box.style.setProperty('--turn',((event.clientX-r.left)/r.width-.5)*7+'deg');
  box.style.setProperty('--tilt',(.5-(event.clientY-r.top)/r.height)*6+'deg');
});
box.addEventListener('pointerleave',() => {
  box.style.removeProperty('--turn'); box.style.removeProperty('--tilt');
});
function showLetter(letter, playFirst=false) {
  if(active) active.pause();
  const key = letter.dataset.group;
  const items = groups[key];
  for(const item of letters) item.setAttribute('aria-pressed',String(item === letter));
  document.querySelector('#groupTitle').textContent = letter.innerText;
  document.querySelector('#count').textContent = new Intl.NumberFormat('hi-IN-u-nu-deva').format(items.length)+' डेमो';
  document.querySelector('#notice').textContent = '';
  tracks.replaceChildren();
  for(const [id,title,duration] of items) {
    const row = document.createElement('article');
    row.className = 'track';
    const label = document.createElement('div');
    const heading = document.createElement('b'); heading.textContent = title;
    const time = document.createElement('small'); time.textContent = duration;
    label.append(heading,time);
    const audio = document.createElement('audio');
    audio.controls = true; audio.preload = 'none'; audio.setAttribute('aria-label',title);
    audio.src = id ? 'assets/track-'+id+'.mp3' : 'assets/ringtone.mp3';
    audio.addEventListener('play',() => {
      if(active && active !== audio) active.pause();
      active = audio; video.pause();
    });
    audio.addEventListener('error',() => {
      document.querySelector('#notice').textContent = 'गीत लोड नहीं हो पाया। कृपया पेज दोबारा खोलें।';
    });
    row.append(label,audio);
    if(orderNumber) {
      const order = document.createElement('a'); order.className='order';
      const itemType = id ? 'गीत' : 'रिंगटोन';
      const message = 'नमस्ते DN Studio, मुझे अपने किसी खास के नाम का '+itemType+' बनवाना है। मुझे यह डेमो पसंद आया — '+title+' ('+duration+')। कृपया कीमत और डिलीवरी का समय बताइए।';
      order.href='https://wa.me/'+orderNumber+'?text='+encodeURIComponent(message);
      order.target='_blank'; order.rel='noopener';
      order.textContent='WhatsApp पर ऐसा '+(id?'गीत':'रिंगटोन')+' बनवाएँ'; row.append(order);
    }
    tracks.append(row);
  }
  if(playFirst) {
    document.querySelector('#songs').focus({preventScroll:true});
    document.querySelector('#songs').scrollIntoView({block:'start'});
    tracks.querySelector('audio').play().catch(() => {});
  }
}
for(const letter of letters) letter.addEventListener('click',() => showLetter(letter,true));
showLetter(letters[0]);
document.querySelector('#watch').addEventListener('click',() => {
  if(active) active.pause();
  film.showModal(); video.currentTime=0; video.play().catch(() => {});
});
document.querySelector('#closeFilm').addEventListener('click',() => film.close());
film.addEventListener('close',() => video.pause());
