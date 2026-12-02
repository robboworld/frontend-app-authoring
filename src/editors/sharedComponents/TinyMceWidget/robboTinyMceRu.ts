/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 * Part of the Robbo Open edX distribution. See NOTICE at repository root.
 *
 * Russian strings for the Studio TinyMCE 5 toolbars. TinyMCE ships here without language packs, so the
 * empty editor showed «Paragraph» and every button tooltip (also its accessible name) was English.
 * Only the toolbar is covered; dialogs (link, image, table) stay English until a full language pack is added.
 */
import tinymce from 'tinymce';

const RU: Record<string, string> = {
  Undo: 'Отменить',
  Redo: 'Повторить',
  Blocks: 'Стиль текста',
  Paragraph: 'Абзац',
  'Heading 1': 'Заголовок 1',
  'Heading 2': 'Заголовок 2',
  'Heading 3': 'Заголовок 3',
  'Heading 4': 'Заголовок 4',
  'Heading 5': 'Заголовок 5',
  'Heading 6': 'Заголовок 6',
  Preformatted: 'Моноширинный текст',
  Div: 'Блок (div)',
  Bold: 'Жирный',
  Italic: 'Курсив',
  Underline: 'Подчёркнутый',
  'Text color': 'Цвет текста',
  'Background color': 'Цвет фона',
  'Remove color': 'Убрать цвет',
  'Custom color': 'Свой цвет',
  'Align left': 'По левому краю',
  'Align center': 'По центру',
  'Align right': 'По правому краю',
  Justify: 'По ширине',
  'Bullet list': 'Маркированный список',
  'Numbered list': 'Нумерованный список',
  'Decrease indent': 'Уменьшить отступ',
  'Increase indent': 'Увеличить отступ',
  Blockquote: 'Цитата',
  'Insert/edit link': 'Вставить или изменить ссылку',
  'Remove link': 'Удалить ссылку',
  'Insert/edit image': 'Вставить или изменить изображение',
  'Insert/edit code sample': 'Вставить или изменить код',
  Table: 'Таблица',
  Emoticons: 'Эмодзи',
  'Special character': 'Специальный символ',
  'Special characters': 'Специальные символы',
  'Clear formatting': 'Очистить форматирование',
  'Horizontal line': 'Горизонтальная линия',
  'More...': 'Ещё...',
  'Accessibility Checker': 'Проверка доступности',
};

/** TinyMCE `language` for the site locale: registers the Russian strings once, `undefined` keeps English. */
export const getRobboTinyMceLanguage = (locale: string): string | undefined => {
  if (!locale || !locale.toLowerCase().startsWith('ru')) {
    return undefined;
  }
  // Registered before the editor starts, so TinyMCE does not try to download langs/ru.js.
  if (!tinymce.util.I18n.hasCode('ru')) {
    tinymce.addI18n('ru', RU);
  }
  return 'ru';
};
