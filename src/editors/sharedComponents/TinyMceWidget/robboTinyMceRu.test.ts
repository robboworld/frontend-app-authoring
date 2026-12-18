/**
 * Copyright (C) 2026 Robbo <https://robbo.ru>
 * SPDX-License-Identifier: AGPL-3.0-only
 * Part of the Robbo Open edX distribution. See NOTICE at repository root.
 */
import tinymce from 'tinymce';

import { getRobboTinyMceLanguage, RU_EDITOR } from './robboTinyMceRu';
import { RU_DIALOGS } from './robboTinyMceRuDialogs';

const { I18n } = tinymce.util;

describe('getRobboTinyMceLanguage', () => {
  afterEach(() => {
    jest.restoreAllMocks();
    I18n.setCode('en');
  });

  it('keeps English and registers nothing for other site languages', () => {
    const register = jest.spyOn(tinymce, 'addI18n');
    expect(getRobboTinyMceLanguage('en')).toBeUndefined();
    expect(getRobboTinyMceLanguage('en-us')).toBeUndefined();
    expect(getRobboTinyMceLanguage('')).toBeUndefined();
    expect(register).not.toHaveBeenCalled();
  });

  it('registers Russian for the Russian site language', () => {
    expect(getRobboTinyMceLanguage('ru')).toBe('ru');
    expect(getRobboTinyMceLanguage('ru-RU')).toBe('ru');
    I18n.setCode('ru');
    expect(I18n.translate('Undo')).toBe('Отменить');
    expect(I18n.translate('Cancel')).toBe('Отмена');
    // TinyMCE looks keys up in lower case: the dialog title «Insert/Edit Link» uses the toolbar's «Insert/edit link».
    expect(I18n.translate('Insert/Edit Link')).toBe('Вставить или изменить ссылку');
    expect(I18n.translate('Table properties')).toBe('Свойства таблицы');
    expect(I18n.translate('Embed iframe')).toBe('Встроить страницу (iframe)');
    expect(I18n.translate('Cell spacing')).toBe('Между ячейками');
    expect(I18n.translate('Table caption')).toBe('Подпись таблицы');
    expect(I18n.translate('ruble sign')).toBe('Знак рубля');
    expect(I18n.translate(['Invalid hex color code: {0}', 'zz'])).toBe('Неверный код цвета: zz');
  });

  it('leaves the English editor in English after Russian was registered', () => {
    getRobboTinyMceLanguage('ru');
    I18n.setCode('en');
    expect(I18n.translate('Cancel')).toBe('Cancel');
    expect(I18n.translate('Table properties')).toBe('Table properties');
  });
});

describe('Russian TinyMCE strings', () => {
  const sections = [RU_EDITOR, RU_DIALOGS];
  const RU = { ...RU_EDITOR, ...RU_DIALOGS };

  it('writes each key once (TinyMCE ignores case, a second spelling would silently win)', () => {
    const keys = sections.flatMap((section) => Object.keys(section).map((key) => key.toLowerCase()));
    const repeated = keys.filter((key, index) => keys.indexOf(key) !== index);
    expect(repeated).toEqual([]);
  });

  it('translates every key', () => {
    const empty = Object.entries(RU).filter(([, value]) => !value.trim()).map(([key]) => key);
    expect(empty).toEqual([]);
  });

  it('keeps the {0} placeholders', () => {
    const lost = Object.entries(RU)
      .filter(([key, value]) => key.includes('{0}') !== value.includes('{0}'))
      .map(([key]) => key);
    expect(lost).toEqual([]);
  });
});
