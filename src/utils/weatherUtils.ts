import { AirQualityData, TempUnit } from '../types/weather';

export interface WeatherConditionInfo {
  label: string;
  description: string;
  iconName: string;
  type: 'sunny' | 'cloudy' | 'rainy' | 'stormy' | 'foggy' | 'snowy';
  bgGradientDay: string;
  bgGradientNight: string;
  textColor: string;
}

export function getWeatherCondition(code: number, isDay: number = 1): WeatherConditionInfo {
  switch (code) {
    case 0:
      return {
        label: 'Trời quang đãng',
        description: isDay ? 'Nắng đẹp, bầu trời trong xanh' : 'Đêm quang đãng, trời trong',
        iconName: isDay ? 'Sun' : 'Moon',
        type: 'sunny',
        bgGradientDay: 'from-amber-500/20 via-orange-500/10 to-transparent',
        bgGradientNight: 'from-indigo-900/30 via-slate-900/20 to-transparent',
        textColor: 'text-amber-400',
      };
    case 1:
      return {
        label: 'Hầu như không mây',
        description: 'Bầu trời thoáng đãng, nắng nhẹ',
        iconName: isDay ? 'SunDim' : 'MoonStar',
        type: 'sunny',
        bgGradientDay: 'from-amber-500/15 via-sky-500/10 to-transparent',
        bgGradientNight: 'from-blue-950/40 via-slate-900/20 to-transparent',
        textColor: 'text-amber-300',
      };
    case 2:
      return {
        label: 'Mây rải rác',
        description: 'Trời có mây từng phần xen kẽ nắng',
        iconName: isDay ? 'CloudSun' : 'CloudMoon',
        type: 'cloudy',
        bgGradientDay: 'from-sky-500/20 via-slate-500/10 to-transparent',
        bgGradientNight: 'from-slate-900/40 via-slate-800/20 to-transparent',
        textColor: 'text-sky-300',
      };
    case 3:
      return {
        label: 'Nhiều mây',
        description: 'Trời u ám, mây phủ kín',
        iconName: 'Cloud',
        type: 'cloudy',
        bgGradientDay: 'from-slate-600/25 via-slate-700/15 to-transparent',
        bgGradientNight: 'from-slate-950/60 via-slate-900/30 to-transparent',
        textColor: 'text-slate-300',
      };
    case 45:
    case 48:
      return {
        label: 'Có sương mù',
        description: 'Tầm nhìn hạn chế do sương mù dày',
        iconName: 'CloudFog',
        type: 'foggy',
        bgGradientDay: 'from-teal-600/20 via-slate-600/15 to-transparent',
        bgGradientNight: 'from-teal-950/30 via-slate-900/20 to-transparent',
        textColor: 'text-teal-300',
      };
    case 51:
    case 53:
    case 55:
      return {
        label: 'Mưa phùn',
        description: 'Mưa nhỏ bay bay rải rác',
        iconName: 'CloudDrizzle',
        type: 'rainy',
        bgGradientDay: 'from-cyan-600/20 via-blue-600/10 to-transparent',
        bgGradientNight: 'from-cyan-950/40 via-slate-900/20 to-transparent',
        textColor: 'text-cyan-300',
      };
    case 61:
      return {
        label: 'Mưa rào nhẹ',
        description: 'Có mưa rào nhỏ ngắt quãng',
        iconName: 'CloudRain',
        type: 'rainy',
        bgGradientDay: 'from-blue-600/25 via-cyan-600/10 to-transparent',
        bgGradientNight: 'from-blue-950/50 via-slate-900/30 to-transparent',
        textColor: 'text-blue-300',
      };
    case 63:
      return {
        label: 'Mưa rào vừa',
        description: 'Mưa rào đều hạt, cần mang theo dù',
        iconName: 'CloudRain',
        type: 'rainy',
        bgGradientDay: 'from-blue-700/30 via-slate-700/20 to-transparent',
        bgGradientNight: 'from-blue-950/60 via-slate-900/40 to-transparent',
        textColor: 'text-blue-400',
      };
    case 65:
      return {
        label: 'Mưa to xối xả',
        description: 'Mưa to diện rộng, chú ý đường trơn trượt',
        iconName: 'CloudRain',
        type: 'rainy',
        bgGradientDay: 'from-indigo-800/35 via-blue-900/20 to-transparent',
        bgGradientNight: 'from-indigo-950/70 via-slate-950/40 to-transparent',
        textColor: 'text-blue-400',
      };
    case 80:
    case 81:
    case 82:
      return {
        label: 'Mưa rào rải rác',
        description: 'Mưa rào cường độ mạnh theo từng cơn',
        iconName: 'CloudRainWind',
        type: 'rainy',
        bgGradientDay: 'from-sky-700/30 via-blue-800/15 to-transparent',
        bgGradientNight: 'from-slate-900/60 via-blue-950/30 to-transparent',
        textColor: 'text-sky-400',
      };
    case 95:
    case 96:
    case 99:
      return {
        label: 'Mưa dông, có sét',
        description: 'Dông sét nguy hiểm, đề phòng gió giật mạnh',
        iconName: 'CloudLightning',
        type: 'stormy',
        bgGradientDay: 'from-violet-900/40 via-amber-700/20 to-transparent',
        bgGradientNight: 'from-purple-950/70 via-slate-950/50 to-transparent',
        textColor: 'text-violet-400',
      };
    case 71:
    case 73:
    case 75:
    case 85:
    case 86:
      return {
        label: 'Tuyết rơi',
        description: 'Có tuyết hoặc băng giá',
        iconName: 'Snowflake',
        type: 'snowy',
        bgGradientDay: 'from-slate-200/20 via-sky-300/10 to-transparent',
        bgGradientNight: 'from-slate-800/40 via-blue-950/20 to-transparent',
        textColor: 'text-sky-200',
      };
    default:
      return {
        label: 'Trời nhiều mây',
        description: 'Thời tiết ổn định, nhiều mây',
        iconName: 'Cloud',
        type: 'cloudy',
        bgGradientDay: 'from-slate-600/20 via-slate-700/10 to-transparent',
        bgGradientNight: 'from-slate-950/50 via-slate-900/20 to-transparent',
        textColor: 'text-slate-300',
      };
  }
}

export function formatTemp(tempC: number, unit: TempUnit): string {
  if (tempC === undefined || isNaN(tempC)) return '--°';
  if (unit === 'F') {
    const f = Math.round((tempC * 9) / 5 + 32);
    return `${f}°F`;
  }
  return `${Math.round(tempC)}°C`;
}

export function formatTempRaw(tempC: number, unit: TempUnit): number {
  if (tempC === undefined || isNaN(tempC)) return 0;
  if (unit === 'F') {
    return Math.round((tempC * 9) / 5 + 32);
  }
  return Math.round(tempC);
}

export function getWindDirection(deg: number): { label: string; short: string } {
  const directions = [
    { label: 'Bắc', short: 'B' },
    { label: 'Bắc Đông Bắc', short: 'BĐB' },
    { label: 'Đông Bắc', short: 'ĐB' },
    { label: 'Đông Đông Bắc', short: 'ĐĐB' },
    { label: 'Đông', short: 'Đ' },
    { label: 'Đông Đông Nam', short: 'ĐĐN' },
    { label: 'Đông Nam', short: 'ĐN' },
    { label: 'Nam Đông Nam', short: 'NĐN' },
    { label: 'Nam', short: 'N' },
    { label: 'Nam Tây Nam', short: 'NTN' },
    { label: 'Tây Nam', short: 'TN' },
    { label: 'Tây Tây Nam', short: 'TTN' },
    { label: 'Tây', short: 'T' },
    { label: 'Tây Tây Bắc', short: 'TTB' },
    { label: 'Tây Bắc', short: 'TB' },
    { label: 'Bắc Tây Bắc', short: 'BTB' },
  ];
  const index = Math.round(((deg % 360) / 22.5)) % 16;
  return directions[index] || { label: 'Bắc', short: 'B' };
}

export function getUVLevel(uv: number): {
  level: string;
  color: string;
  badgeBg: string;
  advice: string;
} {
  if (uv <= 2) {
    return {
      level: 'Thấp',
      color: 'text-emerald-400',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300',
      advice: 'Nguy cơ bức xạ thấp. Bạn có thể an tâm vui chơi ngoài trời.',
    };
  }
  if (uv <= 5) {
    return {
      level: 'Trung bình',
      color: 'text-yellow-400',
      badgeBg: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-300',
      advice: 'Nên thoa kem chống nắng, đội mũ và đeo kính râm khi ra đường buổi trưa.',
    };
  }
  if (uv <= 7) {
    return {
      level: 'Cao',
      color: 'text-amber-400',
      badgeBg: 'bg-amber-500/10 border-amber-500/20 text-amber-300',
      advice: 'Bức xạ UV cao. Tránh ở ngoài trời quá lâu từ 11h - 15h, cần che chắn cẩn thận.',
    };
  }
  if (uv <= 10) {
    return {
      level: 'Rất cao',
      color: 'text-red-400',
      badgeBg: 'bg-red-500/10 border-red-500/20 text-red-300',
      advice: 'Nguy cơ gây hại da và mắt rất cao. Hạn chế tối đa ra ngoài vào giữa trưa.',
    };
  }
  return {
    level: 'Cực độ nguy hại',
    color: 'text-purple-400',
    badgeBg: 'bg-purple-500/10 border-purple-500/20 text-purple-300',
    advice: 'Mức độ bỏng da trong vài phút. Bắt buộc ở trong bóng râm hoặc trong nhà.',
  };
}

export function parseAirQuality(usAqi: number, pm25: number): AirQualityData['level'] {
  if (usAqi <= 50) {
    return {
      label: 'Tốt',
      description: 'Chất lượng không khí đạt chuẩn, lý tưởng cho mọi hoạt động ngoài trời.',
      color: 'text-emerald-400',
      textColor: 'text-emerald-400',
      healthAdvice: 'Không khí trong lành, rất tốt cho sức khỏe cả gia đình.',
    };
  }
  if (usAqi <= 100) {
    return {
      label: 'Trung bình',
      description: 'Chất lượng không khí chấp nhận được.',
      color: 'text-yellow-400',
      textColor: 'text-yellow-400',
      healthAdvice: 'Nhóm người quá nhạy cảm nên chú ý nếu xuất hiện triệu chứng hô hấp.',
    };
  }
  if (usAqi <= 150) {
    return {
      label: 'Kém (Nhạy cảm)',
      description: 'Nhóm người nhạy cảm có thể bị ảnh hưởng sức khỏe.',
      color: 'text-orange-400',
      textColor: 'text-orange-400',
      healthAdvice: 'Trẻ em, người cao tuổi và người bệnh hô hấp nên đeo khẩu trang lọc bụi.',
    };
  }
  if (usAqi <= 200) {
    return {
      label: 'Xấu',
      description: 'Có hại cho sức khỏe mọi đối tượng.',
      color: 'text-red-400',
      textColor: 'text-red-400',
      healthAdvice: 'Hạn chế tập thể dục ngoài trời, nên đóng kín cửa và bật máy lọc khí.',
    };
  }
  if (usAqi <= 300) {
    return {
      label: 'Rất xấu',
      description: 'Cảnh báo sức khỏe khẩn cấp, mức độ nguy hại cao.',
      color: 'text-purple-400',
      textColor: 'text-purple-400',
      healthAdvice: 'Tránh hoàn toàn các hoạt động ngoài trời, dùng khẩu trang chuyên dụng N95.',
    };
  }
  return {
    label: 'Nguy hại',
    description: 'Báo động ô nhiễm không khí cực kỳ nghiêm trọng.',
    color: 'text-rose-500',
    textColor: 'text-rose-500',
    healthAdvice: 'Tất cả mọi người nên ở trong nhà và tuân thủ các chỉ dẫn y tế.',
  };
}

export function formatVietnameseDay(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const day = d.getDay();
    const days = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
    return days[day];
  } catch {
    return dateStr;
  }
}

export function formatShortDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    return `${day}/${month}`;
  } catch {
    return dateStr;
  }
}

export function formatHour(timeStr: string): string {
  try {
    const d = new Date(timeStr);
    return `${String(d.getHours()).padStart(2, '0')}:00`;
  } catch {
    return timeStr.slice(11, 16) || timeStr;
  }
}
