import { describe, expect, it } from 'vitest';
import { buildOpeningHours, isReadableBlock, parseDays, parseTimeRanges } from '@/lib/seo/opening-hours';
import { SEED_CONTENT } from '@/lib/content/seed';

const block = (days: string, time: string) => ({ days, time, label: 'x' });

describe('parseDays', () => {
  it.each([
    ['週五、週六', ['Friday', 'Saturday']],
    ['週日、週一、週二', ['Sunday', 'Monday', 'Tuesday']],
    ['週五、六、日', ['Friday', 'Saturday', 'Sunday']],
    ['週五六日', ['Friday', 'Saturday', 'Sunday']],
    ['星期天', ['Sunday']],
    ['周一, 禮拜二', ['Monday', 'Tuesday']],
    ['週五至週日', ['Friday', 'Saturday', 'Sunday']],
    ['週五 – 週一', ['Friday', 'Saturday', 'Sunday', 'Monday']],
    ['週五~日', ['Friday', 'Saturday', 'Sunday']],
    ['週五、週五', ['Friday']],
    ['每日', ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']],
  ])('reads %s', (text, days) => {
    expect(parseDays(text)).toEqual(days);
  });

  it.each(['', '平日', '依公告', '週五（國定假日除外）', '五', '週八', '週五至'])(
    'refuses to guess at "%s"',
    (text) => {
      expect(parseDays(text)).toBeNull();
    }
  );
});

describe('parseTimeRanges', () => {
  it.each([
    ['18:30 – 21:00', [{ opens: '18:30', closes: '21:00' }]],
    ['21:30 – 01:00', [{ opens: '21:30', closes: '01:00' }]],
    ['9:00-17:00', [{ opens: '09:00', closes: '17:00' }]],
    ['18：30～24：00', [{ opens: '18:30', closes: '00:00' }]],
    ['11:30–14:00、17:30–21:00', [{ opens: '11:30', closes: '14:00' }, { opens: '17:30', closes: '21:00' }]],
  ])('reads %s', (text, ranges) => {
    expect(parseTimeRanges(text)).toEqual(ranges);
  });

  it.each(['', '晚上', '18:30 起', '18:30', '25:00 – 26:00', '18:60 – 21:00', '18:30 – 24:30', '18:30 – 18:30', '18:30 – 21:00 (最後點餐)'])(
    'refuses to guess at "%s"',
    (text) => {
      expect(parseTimeRanges(text)).toBeNull();
    }
  );
});

describe('buildOpeningHours', () => {
  const live = {
    mainCourse: block('週五、週六', '18:30 – 21:00'),
    tasting: block('週日、週一、週二', '18:30 – 21:00'),
    wineBar: block('週五、週六、週日、週一', '21:30 – 01:00'),
    closed: '週三、週四公休',
  };

  it('publishes exactly the sessions set in the admin', () => {
    expect(buildOpeningHours(live)).toEqual([
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Saturday'], opens: '18:30', closes: '21:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday', 'Monday', 'Tuesday'], opens: '18:30', closes: '21:00' },
      { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday', 'Saturday', 'Sunday', 'Monday'], opens: '21:30', closes: '01:00' },
    ]);
  });

  it('never lists the closed days', () => {
    const days = buildOpeningHours(live)?.flatMap((spec) => spec.dayOfWeek);
    expect(days).not.toContain('Wednesday');
    expect(days).not.toContain('Thursday');
  });

  it('publishes nothing when any session is unreadable, rather than a partial week', () => {
    expect(buildOpeningHours({ ...live, wineBar: block('依公告', '21:30 – 01:00') })).toBeNull();
  });

  it('can read the default content', () => {
    expect(buildOpeningHours(SEED_CONTENT.restaurant.hours)).toHaveLength(3);
  });

  it('tells the admin editor whether a session is readable', () => {
    expect(isReadableBlock(live.mainCourse)).toBe(true);
    expect(isReadableBlock(block('週五', '晚上'))).toBe(false);
  });
});
