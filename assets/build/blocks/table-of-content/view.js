/******/ (() => { // webpackBootstrap
/*!*********************************************!*\
  !*** ./src/blocks/table-of-content/view.js ***!
  \*********************************************/
document.addEventListener('DOMContentLoaded', function () {
  const tocLinks = document.querySelectorAll('.ablocks-toc-item-link');
  tocLinks.forEach(link => {
    // Guard so the click/observer handlers are not bound twice on a double init.
    if (link.dataset.ablocksTocInit) {
      return;
    }
    link.dataset.ablocksTocInit = '1';
    link.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href').substring(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) {
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
        tocLinks.forEach(lnk => lnk.classList.remove('active'));
        this.classList.add('active');
      }
    });
  });
  if (tocLinks.length) {
    const headings = Array.from(tocLinks).map(link => {
      const id = link.getAttribute('href')?.substring(1);
      return document.getElementById(id);
    }).filter(Boolean);
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          tocLinks.forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, {
      rootMargin: '0px 0px -70% 0px',
      threshold: 0.1
    });
    headings.forEach(h => observer.observe(h));
  }
  document.querySelectorAll('.ablocks-toc__see-more').forEach(button => {
    if (button.dataset.ablocksTocInit) {
      return;
    }
    button.dataset.ablocksTocInit = '1';
    button.addEventListener('click', function (e) {
      e.preventDefault();
      const body = button.closest('.ablocks-toc-body');
      const isExpanded = body.classList.toggle('is-expanded');
      button.setAttribute('aria-expanded', String(isExpanded));
      button.textContent = isExpanded ? button.dataset.seeLess : button.dataset.seeMore;
    });
  });
  const ablocksToggleIcons = document.querySelectorAll('.ablocks-toc__header-toggle-icon');
  ablocksToggleIcons.forEach(icon => {
    icon.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      const parentContainer = icon.closest('.ablocks-block');
      const ablocksList = parentContainer.querySelector('.ablocks-toc-body');
      if (ablocksList) {
        if (ablocksList.classList.contains('ablocks-toc__collapse')) {
          ablocksList.classList.remove('ablocks-toc__collapse');
          icon.querySelector('.ablocks-toc__show').style.display = 'flex';
          icon.querySelector('.ablocks-toc__hide').style.display = 'none';
        } else {
          ablocksList.classList.add('ablocks-toc__collapse');
          icon.querySelector('.ablocks-toc__show').style.display = 'none';
          icon.querySelector('.ablocks-toc__hide').style.display = 'flex';
        }
      }
    });
  });
});
/******/ })()
;
//# sourceMappingURL=view.js.map