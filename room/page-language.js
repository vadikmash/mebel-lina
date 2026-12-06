import {language} from './language.js';

document.documentElement.lang = language;
if (language === 'ru') {
  for (const element of document.querySelectorAll('[data-ru]')) {
    element.textContent = element.dataset.ru;
  }
  for (const attribute of ['aria-label', 'title']) {
    const translation = 'data-ru-' + attribute;
    for (const element of document.querySelectorAll('[' + translation + ']')) {
      element.setAttribute(attribute, element.getAttribute(translation));
    }
  }
}
