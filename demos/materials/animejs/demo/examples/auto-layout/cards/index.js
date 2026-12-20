import { createLayout, utils, stagger } from '../../../../vendor/animejs@4.5.0/dist/modules/index.js';

const $cards = /** @type {HTMLElement} */(document.getElementById('cards'));
const $buttons = utils.$('.controls fieldset button');

const lorem = [
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
  'Sed do eiusmod tempor incididunt ut labore et dolore magna.',
  'Ut enim ad minim veniam, quis nostrud exercitation ullamco.',
  'Duis aute irure dolor in reprehenderit in voluptate velit.',
  'Excepteur sint occaecat cupidatat non proident sunt in culpa.',
  'Nemo enim ipsam voluptatem quia voluptas sit aspernatur aut.',
];

const photos = utils.shuffle([109, 220, 141, 445, 497, 585, 1065, 261, 254, 243, 525, 826]);

for (let i = 1; i <= photos.length; i++) {
  $cards.innerHTML += `
    <div class="card">
      <img src="../../assets/images/picsum-${photos[i - 1]}.jpg" alt="Photo ${i}">
      <div class="info">
        <h3>Card Title ${i}</h3>
        <p>${lorem[i % lorem.length]}</p>
      </div>
    </div>
  `;
}

const layout = createLayout($cards, {
  duration: 750,
  ease: 'inOutExpo',
});

const views = ['tiles', 'list', 'uniform'];
let currentView = views.indexOf('list');

$buttons.forEach($btn => {
  $btn.onclick = () => {
    const newView = views.indexOf($btn.dataset.view || '');
    if (newView === -1 || newView === currentView) return;
    const reversed = newView < currentView;
    currentView = newView;
    layout.update(() => {
      $buttons.forEach($b => $b.classList.remove('is-active'));
      $btn.classList.add('is-active');
      $cards.classList.remove(...views);
      $cards.classList.add(views[newView]);
    }, {
      delay: stagger([0, 500], { reversed }),
    });
  };
});
