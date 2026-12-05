import {smoothStep} from '../../illustration/motion';

export const scenes = [
  {start: 0, still: 6, slug: '01-nhu-cau', title: '1.000 W còn thiếu từ đâu?'},
  {start: 11, still: 19, slug: '02-dan-pin-dc', title: 'Đưa điện mặt trời lên mái'},
  {start: 22, still: 29, slug: '03-inverter', title: 'Chuyển từ DC sang AC'},
  {start: 33, still: 40, slug: '04-hoa-luoi', title: 'Hai nguồn, một nút AC chung'},
  {start: 47, still: 56, slug: '05-hai-nguon', title: 'Điện lưới bù phần còn thiếu'},
  {start: 60, still: 65, slug: '06-may-che', title: 'Mây che, tải vẫn chạy'},
  {start: 74, still: 82, slug: '07-phat-du', title: 'Điện dư có thể đi ra lưới'},
  {start: 87, still: 96, slug: '08-zero-export', title: 'Giới hạn phát ngược'},
  {start: 100, still: 108, slug: '09-mat-luoi', title: 'Trời nắng, inverter dừng AC'},
  {start: 112, still: 129, slug: '10-du-phong', title: 'Chỉ tải dự phòng có điện'},
  {start: 132, still: 143, slug: '11-tong-ket-cta', title: 'Một ngôi nhà, ba nguồn phối hợp'},
] as const;

export const duration = 145;
export const fps = 30;
export const ramp = (t: number, start: number, span = 1.4) => smoothStep((t - start) / span);

export function solarState(t: number) {
  const scene = Math.max(0, scenes.findLastIndex(item => t >= item.start));
  const conventionalOutage = t >= 101.6 && t < 112;
  const backupOutage = t >= 123.6 && t < 132;
  const gridOnline = !conventionalOutage && !backupOutage;
  const hybrid = t >= 114;
  const backup = hybrid && backupOutage && t >= 126;
  const night = t >= 60 && t < 74 ? ramp(t, 67.5, 2.5) : 0;
  const cloud = t >= 60 && t < 74 ? ramp(t, 60.9, 2.1) : 0;
  const ceiling = t < 35 ? 0 : scene >= 6 ? 4000 : Math.round(2000 * (1 - .75 * cloud) * (1 - night));
  const charging = hybrid && gridOnline && t < 123.6 && t >= 118.5;
  const chargeWatts = charging ? 600 : 0;
  const pv = gridOnline ? scene >= 7 && !hybrid
    ? Math.round(4000 - 1000 * ramp(t, 92, 2.2))
    : hybrid ? 3000 + chargeWatts : ceiling : 0;
  const load = !gridOnline ? 0 : scene >= 3 && scene <= 4 ? Math.round(2300 + 700 * ramp(t, 47.3, 2)) : 3000;
  const grid = load + chargeWatts - pv;
  return {scene, t, conventionalOutage, backupOutage, gridOnline, hybrid, backup, charging, chargeWatts, night, cloud, ceiling, pv, load, grid};
}
