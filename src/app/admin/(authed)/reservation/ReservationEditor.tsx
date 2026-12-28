'use client';

import type { Restaurant, HoursBlock } from '@/lib/content/types';
import { updateRestaurant } from '@/app/actions/content';
import Field from '@/components/admin/Field';
import SaveBar from '@/components/admin/SaveBar';
import { useEditorForm } from '@/components/admin/useEditorForm';
import { isReadableBlock } from '@/lib/seo/opening-hours';
import { useBeforeUnload } from '@/lib/hooks/useBeforeUnload';

type HoursKey = 'mainCourse' | 'tasting' | 'wineBar';

const HOURS_KEYS: { key: HoursKey; title: string }[] = [
  { key: 'mainCourse', title: '主食套餐時段' },
  { key: 'tasting', title: '品味套餐時段' },
  { key: 'wineBar', title: '深夜 Wine Bar 時段' },
];

export default function ReservationEditor({ initial }: { initial: Restaurant }) {
  const { value, update, status, error, onSubmit } = useEditorForm<Restaurant>(
    initial,
    async (next) => updateRestaurant(next)
  );
  useBeforeUnload(status === 'dirty');

  function patchHours(key: HoursKey, p: Partial<HoursBlock>) {
    update((v) => ({
      ...v,
      hours: { ...v.hours, [key]: { ...v.hours[key], ...p } },
    }));
  }

  return (
    <form onSubmit={onSubmit}>
      <div className="adm-card">
        <div className="adm-card-head">
          <h3>基本資訊</h3>
        </div>
        <Field label="地址">
          <input
            type="text"
            value={value.address}
            onChange={(e) => update((v) => ({ ...v, address: e.target.value }))}
          />
        </Field>
        <Field
          label="電話"
          hint="建議使用 E.164 格式（如 +886-7-123-4567）。留空則公開頁與結構化資料皆隱藏電話。"
        >
          <input
            type="tel"
            inputMode="tel"
            placeholder="+886-7-XXX-XXXX"
            value={value.telephone ?? ''}
            onChange={(e) => update((v) => ({ ...v, telephone: e.target.value }))}
          />
        </Field>
        <div className="adm-grid-2">
          <Field label="緯度 (Latitude)">
            <input
              type="number"
              step="0.000001"
              value={value.lat}
              onChange={(e) => update((v) => ({ ...v, lat: Number(e.target.value) }))}
            />
          </Field>
          <Field label="經度 (Longitude)">
            <input
              type="number"
              step="0.000001"
              value={value.lng}
              onChange={(e) => update((v) => ({ ...v, lng: Number(e.target.value) }))}
            />
          </Field>
        </div>
        <Field
          label="Google 地圖嵌入網址"
          hint="到 Google Maps 點分享 → 嵌入網址 → 複製 src 連結（僅接受 google.com/maps/embed 網址）"
        >
          <textarea
            value={value.mapEmbedUrl}
            rows={3}
            onChange={(e) => update((v) => ({ ...v, mapEmbedUrl: e.target.value }))}
          />
        </Field>
      </div>

      {HOURS_KEYS.map(({ key, title }) => (
        <div key={key} className="adm-card">
          <div className="adm-card-head">
            <h3>{title}</h3>
          </div>
          <div className="adm-grid-2">
            <Field label="標籤" hint="顯示在預約區的小標題">
              <input
                type="text"
                value={value.hours[key].label}
                onChange={(e) => patchHours(key, { label: e.target.value })}
              />
            </Field>
            <Field label="日期" hint="如：週五、週六，或 週五至週日">
              <input
                type="text"
                value={value.hours[key].days}
                onChange={(e) => patchHours(key, { days: e.target.value })}
              />
            </Field>
          </div>
          <Field
            label="時段"
            hint={
              isReadableBlock(value.hours[key])
                ? '如：18:30 – 01:00。Google 搜尋的營業時間也會用這裡的設定。'
                : '⚠ 看不懂這組日期或時段，Google 會暫時收不到營業時間。請照「週五、週六」與「18:30 – 01:00」的格式填寫，補充說明請寫在備註。'
            }
          >
            <input
              type="text"
              value={value.hours[key].time}
              onChange={(e) => patchHours(key, { time: e.target.value })}
            />
          </Field>
          <Field
            label="備註"
            hint="顯示於時段下方的補充說明，如「現場排隊翻桌，不提供訂位」。留空則不顯示。"
          >
            <input
              type="text"
              maxLength={120}
              value={value.hours[key].note ?? ''}
              onChange={(e) => patchHours(key, { note: e.target.value })}
            />
          </Field>
        </div>
      ))}

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>公休</h3>
        </div>
        <Field label="公休日">
          <input
            type="text"
            value={value.hours.closed}
            onChange={(e) => update((v) => ({ ...v, hours: { ...v.hours, closed: e.target.value } }))}
          />
        </Field>
        <Field
          label="公休備註"
          hint="顯示於公休日下方的補充說明。留空則不顯示。"
        >
          <input
            type="text"
            maxLength={120}
            value={value.hours.closedNote ?? ''}
            onChange={(e) =>
              update((v) => ({ ...v, hours: { ...v.hours, closedNote: e.target.value } }))
            }
          />
        </Field>
      </div>

      <div className="adm-card">
        <div className="adm-card-head">
          <h3>線上訂位</h3>
          <span className="hint">首頁「Online Reservation」按鈕的連結目標</span>
        </div>
        <Field
          label="預約頁面網址"
          hint="必須以 http:// 或 https:// 開頭，如 https://inline.app/booking/AILAV。留空則隱藏首頁訂位按鈕。"
        >
          <input
            type="url"
            placeholder="https://"
            value={value.reservationUrl ?? ''}
            onChange={(e) =>
              update((v) => ({ ...v, reservationUrl: e.target.value }))
            }
          />
        </Field>
      </div>

      <SaveBar status={status} error={error} />
    </form>
  );
}
