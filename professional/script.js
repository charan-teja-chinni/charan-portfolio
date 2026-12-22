const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');

function closeNavigation() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
}

menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  navigation.classList.toggle('open', isOpen);
});

navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeNavigation));
window.addEventListener('resize', () => {
  if (window.matchMedia('(min-width: 621px)').matches) closeNavigation();
});

document.querySelector('#year').textContent = new Date().getFullYear();
