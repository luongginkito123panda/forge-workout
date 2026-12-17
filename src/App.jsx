import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  LayoutDashboard,
  Dumbbell,
  BookOpen,
  BarChart3,
  History,
  User,
  Play,
  Pause,
  CheckCircle2,
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Clock,
  Flame,
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Download,
  Upload,
  RotateCcw,
  Search,
  Filter,
  X,
  Trophy,
  Activity,
  HeartPulse,
  ShieldCheck,
  Zap,
  Calendar,
  Edit3,
  SkipForward,
  Check,
  Sparkles,
  Scale,
  Info,
  Minus,
  Camera,
  ImagePlus,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';

// ============================================================================
// CONSTANTS & LOCAL STORAGE KEYS
// ============================================================================
const STORAGE_KEY = 'forge_workout_app_v1';
const CUSTOM_IMAGES_KEY = 'forge_custom_images_v1';
const WEEKLY_PLAN_KEY = 'forge_weekly_plan_v1';

const DAYS_OF_WEEK = [
  { id: 'mon', label: 'Thứ 2', short: 'T2' },
  { id: 'tue', label: 'Thứ 3', short: 'T3' },
  { id: 'wed', label: 'Thứ 4', short: 'T4' },
  { id: 'thu', label: 'Thứ 5', short: 'T5' },
  { id: 'fri', label: 'Thứ 6', short: 'T6' },
  { id: 'sat', label: 'Thứ 7', short: 'T7' },
  { id: 'sun', label: 'Chủ nhật', short: 'CN' },
];

const DEFAULT_WEEKLY_PLAN = {
  mon: { name: 'Ngực & Tay sau', muscles: ['Ngực', 'Tay sau'], isRest: false },
  tue: { name: 'Lưng & Tay trước', muscles: ['Lưng', 'Tay trước'], isRest: false },
  wed: { name: 'Nghỉ phục hồi', muscles: [], isRest: true },
  thu: { name: 'Chân & Mông', muscles: ['Đùi trước', 'Đùi sau', 'Mông'], isRest: false },
  fri: { name: 'Vai & Bụng', muscles: ['Vai', 'Bụng'], isRest: false },
  sat: { name: 'Toàn thân (Full Body)', muscles: ['Ngực', 'Lưng', 'Đùi trước'], isRest: false },
  sun: { name: 'Nghỉ phục hồi', muscles: [], isRest: true },
};

// Map JS Date.getDay() (0=Sun, 1=Mon...) to our day id
const getTodayPlanId = () => {
  const map = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  return map[new Date().getDay()];
};

// Compress uploaded image client-side using HTML5 Canvas (max 480px, JPEG 0.72)
const compressImageFile = (file, maxSize = 480, quality = 0.72) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else {
          if (height > maxSize) {
            width = Math.round((width * maxSize) / height);
            height = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#0F1215';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const MUSCLE_GROUPS = [
  'Ngực',
  'Lưng',
  'Vai',
  'Tay trước',
  'Tay sau',
  'Cẳng tay',
  'Đùi trước',
  'Đùi sau',
  'Mông',
  'Bắp chân',
  'Bụng',
];

const EQUIPMENT_OPTIONS = [
  'Tạ đơn (≤20kg/quả)',
  'Thanh nối tạ đòn (≤40kg)',
  'Cáp đơn (Trên xuống / Ngang)',
];

const DIFFICULTY_LEVELS = ['Cơ bản', 'Trung cấp', 'Nâng cao'];

// ============================================================================
// CUSTOM SVG MOVEMENT ILLUSTRATIONS (Matching posture & home equipment)
// ============================================================================
const ExerciseIllustration = ({ pattern, customImage = null, alt = '', className = 'w-full h-36' }) => {
  if (customImage) {
    return (
      <div className={`${className} rounded-xl overflow-hidden bg-[#0F1215] border border-[#262B31] relative`}>
        <img src={customImage} alt={alt} className="w-full h-full object-cover" />
      </div>
    );
  }
  const stroke = '#A3E635';
  const body = '#E5E7EB';
  const equip = '#94A3B8';
  const bg = '#0F1215';

  const renderScene = () => {
    switch (pattern) {
      case 'floor-press':
        return (
          <g>
            <line x1="15" y1="95" x2="185" y2="95" stroke="#374151" strokeWidth="2" />
            <circle cx="48" cy="83" r="8" fill={body} />
            <line x1="56" y1="86" x2="112" y2="86" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="112" y1="86" x2="138" y2="66" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="138" y1="66" x2="154" y2="94" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="78" y1="86" x2="78" y2="45" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <rect x="64" y="38" width="28" height="8" rx="3" fill={equip} />
            <circle cx="62" cy="42" r="5" fill={stroke} />
            <circle cx="94" cy="42" r="5" fill={stroke} />
            <path d="M110 68 L110 38 M104 44 L110 38 L116 44" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'cable-chest-fly':
      case 'cable-high-low':
        return (
          <g>
            <rect x="20" y="15" width="12" height="12" rx="2" fill={equip} />
            <line x1="26" y1="27" x2="26" y2="100" stroke="#374151" strokeWidth="3" />
            <line x1="32" y1="21" x2="108" y2="68" stroke={stroke} strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="118" cy="34" r="8" fill={body} />
            <line x1="118" y1="42" x2="112" y2="70" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="112" y1="70" x2="102" y2="98" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="112" y1="70" x2="128" y2="98" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="115" y1="48" x2="108" y2="68" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <path d="M90 52 L96 76 M90 71 L96 76 L101 69" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'cable-horizontal':
        return (
          <g>
            <rect x="22" y="15" width="8" height="85" fill="#374151" />
            <circle cx="30" cy="54" r="4" fill={equip} />
            <line x1="34" y1="54" x2="102" y2="54" stroke={stroke} strokeWidth="2" strokeDasharray="4 2" />
            <circle cx="122" cy="32" r="8" fill={body} />
            <line x1="122" y1="40" x2="122" y2="70" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="122" y1="70" x2="114" y2="98" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="122" y1="70" x2="132" y2="98" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="122" y1="46" x2="102" y2="54" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <path d="M68 42 L94 42 M88 37 L94 42 L88 47" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'bent-row':
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#374151" strokeWidth="2" />
            <circle cx="132" cy="40" r="8" fill={body} />
            <line x1="126" y1="46" x2="86" y2="62" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="86" y1="62" x2="82" y2="96" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="114" y1="50" x2="118" y2="82" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <circle cx="118" cy="84" r="6" fill={equip} />
            <path d="M132 82 L132 58 M126 64 L132 58 L138 64" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'squat':
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#374151" strokeWidth="2" />
            <circle cx="100" cy="30" r="8" fill={body} />
            <line x1="100" y1="38" x2="92" y2="68" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="92" y1="68" x2="114" y2="78" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="114" y1="78" x2="104" y2="96" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <rect x="82" y="34" width="36" height="6" rx="2" fill={equip} />
            <circle cx="80" cy="37" r="5" fill={stroke} />
            <circle cx="120" cy="37" r="5" fill={stroke} />
            <path d="M62 42 L62 76 M56 70 L62 76 L68 70" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'rdl':
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#374151" strokeWidth="2" />
            <circle cx="136" cy="48" r="8" fill={body} />
            <line x1="128" y1="52" x2="86" y2="60" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="86" y1="60" x2="90" y2="96" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="122" y1="54" x2="122" y2="82" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
            <circle cx="122" cy="86" r="7" fill={equip} />
            <path d="M74 42 Q64 60 76 74" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
          </g>
        );
      case 'overhead-press':
      case 'curl':
      default:
        return (
          <g>
            <line x1="20" y1="98" x2="180" y2="98" stroke="#374151" strokeWidth="2" />
            <circle cx="100" cy="30" r="8" fill={body} />
            <line x1="100" y1="38" x2="100" y2="70" stroke={body} strokeWidth="6" strokeLinecap="round" />
            <line x1="100" y1="70" x2="90" y2="96" stroke={body} strokeWidth="5" strokeLinecap="round" />
            <line x1="100" y1="70" x2="110" y2="96" stroke={body} strokeWidth="5" strokeLinecap="round" />
            {pattern === 'overhead-press' ? (
              <>
                <line x1="86" y1="42" x2="80" y2="18" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
                <line x1="114" y1="42" x2="120" y2="18" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
                <circle cx="80" cy="18" r="5" fill={equip} />
                <circle cx="120" cy="18" r="5" fill={equip} />
              </>
            ) : (
              <>
                <line x1="100" y1="44" x2="122" y2="54" stroke={stroke} strokeWidth="4" strokeLinecap="round" />
                <circle cx="124" cy="54" r="5" fill={equip} />
                <path d="M138 72 L138 42 M132 48 L138 42 L144 48" stroke={stroke} strokeWidth="2" fill="none" strokeLinecap="round" />
              </>
            )}
          </g>
        );
    }
  };

  return (
    <svg viewBox="0 0 200 110" className={className} style={{ backgroundColor: bg, borderRadius: '0.75rem' }}>
      {renderScene()}
    </svg>
  );
};

// ============================================================================
// CURATED EXERCISE LIBRARY (36 VERIFIED HOME-EQUIPMENT EXERCISES)
// ============================================================================
const EXERCISES = [
  {
    id: 'db-floor-press',
    name: 'Dumbbell Floor Press (Đẩy ngực nằm sàn)',
    primary: 'Ngực',
    secondary: ['Tay sau', 'Vai'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'floor-press',
    steps: [
      'Nằm ngửa trên sàn, gập đầu gối để bàn chân bám chắc mặt đất.',
      'Cầm hai tạ đơn, đặt khuỷu tay chạm nhẹ sàn tạo góc ~45° so với thân người.',
      'Đẩy mạnh tạ thẳng lên trên cho đến khi hai tay gần duỗi thẳng, siết ngực.',
      'Hạ chậm có kiểm soát cho đến khi bắp tay chạm nhẹ sàn rồi lặp lại.',
    ],
    breathing: 'Hít sâu khi hạ tạ xuống sàn, thở ra dứt khoát khi đẩy tạ lên.',
    mistakes: 'Xòe khuỷu tay quá rộng 90° gây áp lực vai; nảy khuỷu tay mạnh xuống sàn.',
    alternatives: ['bb-floor-press', 'cable-chest-fly', 'db-floor-fly'],
  },
  {
    id: 'bb-floor-press',
    name: 'Barbell Floor Press (Đẩy ngực tạ đòn nằm sàn)',
    primary: 'Ngực',
    secondary: ['Tay sau', 'Vai'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Trung cấp',
    pattern: 'floor-press',
    steps: [
      'Nối hai tạ đơn thành thanh đòn (tối đa 40kg), nằm ngửa trên sàn bên dưới thanh tạ.',
      'Nắm thanh tạ rộng hơn vai một chút, gồng cơ lõi và siết bả vai xuống sàn.',
      'Đẩy thanh tạ lên thẳng phía trên ngực.',
      'Hạ chậm cho đến khi khuỷu tay chạm sàn, dừng 0.5 giây rồi đẩy lên.',
    ],
    breathing: 'Hít vào giữ hơi khi hạ tạ, thở ra khi đẩy qua điểm khó nhất.',
    mistakes: 'Ưỡn lưng dưới quá mức rời khỏi sàn; không khóa cổ tay thẳng.',
    alternatives: ['db-floor-press', 'cable-chest-fly'],
  },
  {
    id: 'db-floor-fly',
    name: 'Dumbbell Floor Fly (Ép ngực nằm sàn tạ đơn)',
    primary: 'Ngực',
    secondary: ['Vai'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'floor-press',
    steps: [
      'Nằm ngửa trên sàn, hai tay cầm tạ đơn thẳng phía trên ngực, lòng bàn tay hướng vào nhau.',
      'Hơi cong nhẹ khuỷu tay, mở rộng hai tay sang hai bên cho đến khi bắp tay chạm nhẹ sàn.',
      'Siết cơ ngực ép hai tạ trở về vị trí ban đầu.',
    ],
    breathing: 'Hít vào khi mở tay xuống, thở ra khi ép tạ lên trên.',
    mistakes: 'Duỗi thẳng hoàn toàn khớp khuỷu tay gây áp lực lên gân.',
    alternatives: ['cable-chest-fly', 'db-floor-press'],
  },
  {
    id: 'cable-chest-fly',
    name: 'Cable Chest Fly (Ép ngực cáp trên xuống/ngang)',
    primary: 'Ngực',
    secondary: ['Vai'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Trung cấp',
    pattern: 'cable-high-low',
    steps: [
      'Gắn tay cầm ở vị trí cao hoặc ngang vai, đứng nghiêng người và bước một chân trước giữ thăng bằng.',
      'Kéo tay cầm từ trên/ngang chéo xuống trước giữa ngực (tập từng bên một).',
      'Siết chặt cơ ngực ở điểm cuối trong 1 giây.',
      'Trả tay về chậm rãi cho đến khi ngực được kéo giãn tối đa.',
    ],
    breathing: 'Thở ra khi ép tay vào trước ngực, hít vào khi mở tay ra.',
    mistakes: 'Dùng quán tính xoay hông quá nhiều; gập khuỷu tay như đang đẩy.',
    alternatives: ['db-floor-press', 'db-floor-fly'],
  },
  {
    id: 'cable-single-press',
    name: 'Cable Single-Arm Chest Press (Đẩy ngực cáp một tay)',
    primary: 'Ngực',
    secondary: ['Tay sau', 'Bụng'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Trung cấp',
    pattern: 'cable-horizontal',
    steps: [
      'Đặt cáp ngang ngực, quay lưng lại với cột cáp, bước chân trước chân sau.',
      'Cầm tay cầm ngang ngực, gồng chặt cơ lõi chống xoay thân người.',
      'Đẩy thẳng tay về phía trước và siết ngực 1 giây.',
      'Thu tay về chậm rãi giữ căng cơ.',
    ],
    breathing: 'Thở ra khi đẩy tay cầm ra trước, hít vào khi thu về.',
    mistakes: 'Xoay vai hoặc vặn thân người theo tay đẩy.',
    alternatives: ['db-floor-press', 'cable-chest-fly'],
  },
  {
    id: 'bb-bent-row',
    name: 'Barbell Bent-Over Row (Chèo tạ đòn gập người)',
    primary: 'Lưng',
    secondary: ['Tay trước', 'Cẳng tay', 'Vai'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Trung cấp',
    pattern: 'bent-row',
    steps: [
      'Đứng rộng bằng vai, gập hông 45°, giữ lưng thẳng hoàn toàn.',
      'Nắm thanh tạ đòn rộng hơn vai, thả lỏng vai xuống.',
      'Kéo thanh tạ về phía rốn/bụng dưới, ép chặt hai bả vai lại với nhau.',
      'Hạ tạ chậm có kiểm soát.',
    ],
    breathing: 'Hít sâu gồng bụng trước khi kéo, thở ra ở đỉnh động tác.',
    mistakes: 'Gù lưng dưới; dùng đà giật người thẳng đứng lên.',
    alternatives: ['db-single-row', 'cable-horizontal-row'],
  },
  {
    id: 'db-single-row',
    name: 'Single-Arm Dumbbell Row (Chèo tạ đơn một tay)',
    primary: 'Lưng',
    secondary: ['Tay trước', 'Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'bent-row',
    steps: [
      'Đứng chân trước chân sau (staggered stance), tay không cầm tạ tì lên đầu gối trước.',
      'Giữ lưng thẳng, để tạ đơn treo thẳng xuống sàn.',
      'Kéo tạ về phía hông, hướng khuỷu tay sát thân người.',
      'Hạ chậm và kéo giãn cơ xô ở điểm thấp nhất.',
    ],
    breathing: 'Thở ra khi kéo tạ lên hông, hít vào khi hạ tạ.',
    mistakes: 'Xoay thân người quá mạnh để nhấc tạ; kéo bằng cổ tay thay vì khuỷu tay.',
    alternatives: ['bb-bent-row', 'cable-horizontal-row'],
  },
  {
    id: 'db-double-row',
    name: 'Double Dumbbell Bent-Over Row (Chèo 2 tạ đơn)',
    primary: 'Lưng',
    secondary: ['Tay trước', 'Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'bent-row',
    steps: [
      'Đứng rộng bằng vai, gập hông 45°, lưng thẳng hoàn toàn.',
      'Cầm hai tạ đơn hai bên đùi, kéo cả hai tạ lên phía hông cùng lúc.',
      'Ép chặt hai bả vai trong 1 giây rồi hạ chậm.',
    ],
    breathing: 'Thở ra khi kéo lên, hít vào khi hạ xuống.',
    mistakes: 'Gù lưng hoặc nhún vai quá cao về phía tai.',
    alternatives: ['bb-bent-row', 'db-single-row'],
  },
  {
    id: 'cable-straight-arm',
    name: 'Cable Straight-Arm Pulldown (Kéo cáp tay thẳng)',
    primary: 'Lưng',
    secondary: ['Tay sau', 'Bụng'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Cơ bản',
    pattern: 'cable-high-low',
    steps: [
      'Đứng đối diện ròng rọc đặt ở vị trí cao nhất, gập nhẹ hông và đầu gối.',
      'Giữ hai tay gần như thẳng, chỉ hơi cong nhẹ khuỷu tay.',
      'Kéo dây cáp theo vòng cung từ trên xuống sát đùi, siết chặt cơ xô.',
      'Thả tay lên chậm để kéo giãn toàn bộ phần xô.',
    ],
    breathing: 'Thở ra khi kéo xuống, hít vào khi đưa tay lên.',
    mistakes: 'Gập khuỷu tay biến thành bài tập tay sau; ngả người quá nhiều.',
    alternatives: ['db-single-row', 'cable-kneeling-pulldown'],
  },
  {
    id: 'cable-kneeling-pulldown',
    name: 'Kneeling Single-Arm Cable Pulldown (Quỳ kéo xô cáp)',
    primary: 'Lưng',
    secondary: ['Tay trước', 'Bụng'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Cơ bản',
    pattern: 'cable-high-low',
    steps: [
      'Quỳ một hoặc hai gối đối diện ròng rọc đặt trên cao.',
      'Nắm tay cầm bằng một tay, duỗi thẳng lên trên kéo giãn xô.',
      'Kéo khuỷu tay chéo xuống sát hông, siết xô 1 giây.',
      'Trả tay lên chậm kiểm soát.',
    ],
    breathing: 'Thở ra khi kéo xuống, hít vào khi trả lên.',
    mistakes: 'Nghiêng người quá nhiều để kéo tạ nặng.',
    alternatives: ['cable-straight-arm', 'db-single-row'],
  },
  {
    id: 'cable-horizontal-row',
    name: 'Cable Single-Arm Horizontal Row (Kéo cáp ngang)',
    primary: 'Lưng',
    secondary: ['Tay trước', 'Vai'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Cơ bản',
    pattern: 'cable-horizontal',
    steps: [
      'Đặt cáp ở độ cao ngang ngực/bụng. Đứng hoặc ngồi bệt trên sàn đối diện cáp.',
      'Giữ thẳng lưng, kéo tay cầm thẳng về phía sườn.',
      'Giữ 1 giây ở điểm co cơ tối đa.',
      'Trả tay cầm về từ từ không để tạ chạm mạnh.',
    ],
    breathing: 'Thở ra khi kéo về, hít vào khi duỗi tay.',
    mistakes: 'Gù lưng hoặc ngửa người ra sau quá đà.',
    alternatives: ['db-single-row'],
  },
  {
    id: 'db-shrug',
    name: 'Dumbbell Shrug (Nhún cầu vai tạ đơn)',
    primary: 'Lưng',
    secondary: ['Vai', 'Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng cầm hai tạ đơn nặng hai bên hông.',
      'Nhún hai vai thẳng lên cao hướng về phía tai, giữ 1 giây.',
      'Hạ vai xuống chậm rãi kéo giãn cơ cầu vai.',
    ],
    breathing: 'Thở ra khi nhún lên, hít vào khi hạ xuống.',
    mistakes: 'Xoay vòng khớp vai gây chấn thương.',
    alternatives: ['bb-shrug'],
  },
  {
    id: 'bb-shrug',
    name: 'Barbell Shrug (Nhún cầu vai thanh đòn)',
    primary: 'Lưng',
    secondary: ['Vai', 'Cẳng tay'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Cơ bản',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng cầm thanh tạ đòn phía trước đùi.',
      'Nhún thẳng vai lên cao, siết cơ cầu vai 1 giây.',
      'Hạ chậm hết biên độ.',
    ],
    breathing: 'Thở ra khi nhún lên, hít vào khi hạ.',
    mistakes: 'Gập khuỷu tay để kéo tạ lên.',
    alternatives: ['db-shrug'],
  },
  {
    id: 'db-overhead-press',
    name: 'Standing Dumbbell Overhead Press (Đẩy vai tạ đơn)',
    primary: 'Vai',
    secondary: ['Tay sau', 'Bụng'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng, hai chân rộng bằng vai, siết mông và bụng để cố định cột sống.',
      'Giữ hai tạ đơn ngang vai, lòng bàn tay hướng về trước hoặc hơi chéo 45°.',
      'Đẩy thẳng hai tạ lên trên đầu mà không ưỡn lưng dưới.',
      'Hạ chậm về vị trí ngang vai.',
    ],
    breathing: 'Hít sâu gồng bụng trước khi đẩy, thở ra khi qua đỉnh đầu.',
    mistakes: 'Ưỡn lưng quá mức; nhún đầu gối lấy đà đẩy tạ.',
    alternatives: ['bb-overhead-press', 'db-arnold-press'],
  },
  {
    id: 'db-arnold-press',
    name: 'Standing Arnold Press (Đẩy vai xoay Arnold)',
    primary: 'Vai',
    secondary: ['Tay sau'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'overhead-press',
    steps: [
      'Cầm hai tạ đơn trước ngực, lòng bàn tay hướng về phía mặt.',
      'Khi đẩy tạ lên trên đầu, đồng thời xoay cổ tay để lòng bàn tay hướng về trước.',
      'Hạ chậm và xoay ngược lại về tư thế ban đầu.',
    ],
    breathing: 'Thở ra khi đẩy lên, hít vào khi hạ về.',
    mistakes: 'Xoay quá nhanh hoặc ưỡn lưng dưới.',
    alternatives: ['db-overhead-press'],
  },
  {
    id: 'bb-overhead-press',
    name: 'Barbell Overhead Press (Đẩy vai thanh đòn)',
    primary: 'Vai',
    secondary: ['Tay sau', 'Bụng'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Nâng cao',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng cầm thanh tạ đòn ngang xương quai xanh.',
      'Siết chặt cơ lõi, đẩy thanh tạ thẳng lên cao qua đầu.',
      'Đẩy nhẹ đầu về trước khi thanh tạ qua trán để khóa trục.',
      'Hạ chậm có kiểm soát về xương quai xanh.',
    ],
    breathing: 'Hít sâu khi hạ, nín hơi nhẹ qua điểm giữa rồi thở ra khi khóa tay.',
    mistakes: 'Khóa lưng dưới cong võng.',
    alternatives: ['db-overhead-press'],
  },
  {
    id: 'db-lateral-raise',
    name: 'Dumbbell Lateral Raise (Dang vai giữa tạ đơn)',
    primary: 'Vai',
    secondary: ['Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng, cầm hai tạ đơn nhẹ hai bên hông, hơi nghiêng người về trước 10°.',
      'Nâng hai tay sang hai bên đến ngang vai, khuỷu tay hơi cong nhẹ.',
      'Dừng 0.5 giây ở đỉnh rồi hạ chậm trong 2–3 giây.',
    ],
    breathing: 'Thở ra khi nâng lên, hít vào khi hạ xuống.',
    mistakes: 'Nhún cầu vai hoặc đánh hông để vung tạ lên.',
    alternatives: ['cable-face-pull', 'db-front-raise'],
  },
  {
    id: 'db-front-raise',
    name: 'Dumbbell Front Raise (Nâng vai trước tạ đơn)',
    primary: 'Vai',
    secondary: ['Ngực'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng cầm hai tạ đơn trước đùi.',
      'Nâng từng tay hoặc cả hai tay thẳng về phía trước đến ngang vai.',
      'Hạ chậm có kiểm soát.',
    ],
    breathing: 'Thở ra khi nâng lên, hít vào khi hạ.',
    mistakes: 'Ngả người ra sau để vung tạ.',
    alternatives: ['db-lateral-raise'],
  },
  {
    id: 'db-rear-delt-fly',
    name: 'Bent-Over Dumbbell Rear Delt Fly (Dang vai sau gập người)',
    primary: 'Vai',
    secondary: ['Lưng'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'bent-row',
    steps: [
      'Gập người về trước 45–60°, lưng thẳng, cầm hai tạ đơn nhẹ thả lỏng xuống sàn.',
      'Mở rộng hai tay sang hai bên bằng lực vai sau, khuỷu tay hơi cong.',
      'Siết vai sau 1 giây rồi hạ chậm.',
    ],
    breathing: 'Thở ra khi dang tay lên, hít vào khi hạ.',
    mistakes: 'Dùng lực lưng quá nhiều thay vì cô lập vai sau.',
    alternatives: ['cable-face-pull'],
  },
  {
    id: 'cable-face-pull',
    name: 'Cable Face Pull (Kéo cáp vai sau)',
    primary: 'Vai',
    secondary: ['Lưng'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Cơ bản',
    pattern: 'cable-horizontal',
    steps: [
      'Đặt cáp ngang tầm mặt hoặc cao hơn một chút.',
      'Kéo tay cầm về phía trán/mặt, đồng thời mở rộng khuỷu tay sang ngang.',
      'Siết chặt vai sau và giữ 1 giây.',
      'Trả tay về chậm rãi.',
    ],
    breathing: 'Thở ra khi kéo về mặt, hít vào khi duỗi tay.',
    mistakes: 'Kéo quá thấp xuống ngực hoặc dùng quá nặng.',
    alternatives: ['db-rear-delt-fly'],
  },
  {
    id: 'db-bicep-curl',
    name: 'Dumbbell Bicep Curl (Cuốn tay trước tạ đơn)',
    primary: 'Tay trước',
    secondary: ['Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'curl',
    steps: [
      'Đứng thẳng, hai tay cầm tạ đơn dọc thân người.',
      'Cố định khuỷu tay sát sườn, cuốn tạ lên và xoay cổ tay ngửa.',
      'Siết chặt bắp tay trước ở đỉnh.',
      'Hạ chậm hết biên độ.',
    ],
    breathing: 'Thở ra khi cuốn lên, hít vào khi hạ xuống.',
    mistakes: 'Đưa khuỷu tay ra trước quá nhiều hoặc lắc lưng.',
    alternatives: ['db-hammer-curl', 'bb-bicep-curl'],
  },
  {
    id: 'db-hammer-curl',
    name: 'Dumbbell Hammer Curl (Cuốn tạ kiểu búa)',
    primary: 'Tay trước',
    secondary: ['Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'curl',
    steps: [
      'Cầm hai tạ đơn với lòng bàn tay hướng vào nhau.',
      'Cuốn tạ lên vai giữ nguyên hướng cổ tay.',
      'Hạ chậm kiểm soát.',
    ],
    breathing: 'Thở ra khi cuốn, hít vào khi hạ.',
    mistakes: 'Dùng đà vai vung tạ.',
    alternatives: ['db-bicep-curl'],
  },
  {
    id: 'bb-bicep-curl',
    name: 'Barbell Bicep Curl (Cuốn tay trước thanh đòn)',
    primary: 'Tay trước',
    secondary: ['Cẳng tay'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Trung cấp',
    pattern: 'curl',
    steps: [
      'Đứng thẳng cầm thanh tạ đòn bằng tay ngửa rộng bằng vai.',
      'Giữ khuỷu tay cố định, cuốn thanh tạ lên ngang vai.',
      'Hạ xuống chậm rãi.',
    ],
    breathing: 'Thở ra khi kéo lên, hít vào khi hạ xuống.',
    mistakes: 'Ngả lưng ra sau để nhấc tạ.',
    alternatives: ['db-bicep-curl', 'cable-high-curl'],
  },
  {
    id: 'cable-high-curl',
    name: 'Cable High-to-Face Curl (Cuốn cáp tay trước ngang đầu)',
    primary: 'Tay trước',
    secondary: ['Cẳng tay'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Trung cấp',
    pattern: 'cable-horizontal',
    steps: [
      'Đặt cáp ngang tầm vai hoặc cao hơn một chút.',
      'Đứng cách xa cột cáp, giữ khuỷu tay ngang vai.',
      'Cuốn tay cầm về phía trán/đầu, siết chặt bắp tay trước.',
      'Duỗi tay chậm rãi có kiểm soát.',
    ],
    breathing: 'Thở ra khi cuốn về, hít vào khi duỗi ra.',
    mistakes: 'Hạ khuỷu tay xuống thấp làm mất áp lực cáp.',
    alternatives: ['db-bicep-curl'],
  },
  {
    id: 'cable-tricep-pushdown',
    name: 'Cable Tricep Pushdown (Đẩy cáp tay sau trên xuống)',
    primary: 'Tay sau',
    secondary: ['Cẳng tay'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Cơ bản',
    pattern: 'cable-high-low',
    steps: [
      'Đặt cáp ở vị trí cao nhất. Đứng hơi nghiêng người về trước.',
      'Khóa chặt khuỷu tay hai bên sườn.',
      'Đẩy thẳng tay cầm xuống phía dưới cho đến khi tay duỗi thẳng hoàn toàn.',
      'Trả lên chậm đến khi cẳng tay song song sàn.',
    ],
    breathing: 'Thở ra khi đẩy xuống, hít vào khi trả lên.',
    mistakes: 'Di chuyển khuỷu tay lên xuống quá nhiều.',
    alternatives: ['db-overhead-ext', 'bb-skull-crusher'],
  },
  {
    id: 'db-overhead-ext',
    name: 'Dumbbell Overhead Tricep Extension (Duỗi tay sau qua đầu)',
    primary: 'Tay sau',
    secondary: ['Vai'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng, dùng hai tay giữ một quả tạ đơn phía trên đầu.',
      'Gập khuỷu tay hạ tạ chậm xuống phía sau gáy.',
      'Đẩy mạnh thẳng tay lên lại, siết tay sau.',
    ],
    breathing: 'Hít vào khi hạ sau đầu, thở ra khi đẩy lên.',
    mistakes: 'Xòe khuỷu tay quá rộng ra hai bên.',
    alternatives: ['cable-tricep-pushdown', 'bb-skull-crusher'],
  },
  {
    id: 'bb-skull-crusher',
    name: 'Barbell Floor Skull Crusher (Duỗi tay sau thanh đòn nằm sàn)',
    primary: 'Tay sau',
    secondary: ['Cẳng tay'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Trung cấp',
    pattern: 'floor-press',
    steps: [
      'Nằm ngửa trên sàn, cầm thanh tạ đòn thẳng lên phía trên vai.',
      'Giữ bắp tay thẳng đứng cố định, gập khuỷu tay hạ thanh tạ về phía trán.',
      'Đẩy thẳng tay lên lại và siết chặt tay sau.',
    ],
    breathing: 'Hít vào khi hạ tạ, thở ra khi đẩy lên.',
    mistakes: 'Xòe khuỷu tay quá rộng hoặc di chuyển vai.',
    alternatives: ['cable-tricep-pushdown', 'db-overhead-ext'],
  },
  {
    id: 'db-wrist-curl',
    name: 'Dumbbell Wrist Curl (Cuốn cẳng tay)',
    primary: 'Cẳng tay',
    secondary: ['Tay trước'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'curl',
    steps: [
      'Ngồi xổm hoặc ngồi trên sàn, đặt cẳng tay lên đùi.',
      'Cầm tạ đơn ngửa tay, hạ cổ tay xuống sâu nhất có thể.',
      'Cuốn cổ tay lên cao hết cỡ, siết cẳng tay.',
    ],
    breathing: 'Thở ra khi cuốn lên, hít vào khi hạ.',
    mistakes: 'Nhấc cẳng tay rời khỏi đùi.',
    alternatives: ['db-reverse-wrist-curl'],
  },
  {
    id: 'db-reverse-wrist-curl',
    name: 'Dumbbell Reverse Wrist Curl (Cuốn cẳng tay sấp)',
    primary: 'Cẳng tay',
    secondary: [],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'curl',
    steps: [
      'Ngồi trên sàn đặt cẳng tay úp lên đùi, cầm tạ đơn nhẹ.',
      'Hạ mu bàn tay xuống thấp rồi gập cổ tay nâng tạ lên cao.',
      'Hạ chậm kiểm soát.',
    ],
    breathing: 'Thở ra khi nâng lên, hít vào khi hạ.',
    mistakes: 'Dùng quá nặng gây đau cổ tay.',
    alternatives: ['db-wrist-curl'],
  },
  {
    id: 'db-goblet-squat',
    name: 'Dumbbell Goblet Squat (Squat ôm tạ đơn)',
    primary: 'Đùi trước',
    secondary: ['Mông', 'Bụng'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'squat',
    steps: [
      'Ôm dọc một quả tạ đơn trước ngực sát thân người.',
      'Đứng rộng hơn vai, mũi chân mở nhẹ 15–30°.',
      'Hạ hông xuống sâu giữa hai gối, giữ lưng thẳng.',
      'Đạp mạnh gót chân đứng lên.',
    ],
    breathing: 'Hít sâu gồng bụng trước khi xuống, thở ra khi đứng lên.',
    mistakes: 'Gối sụp vào trong; gù lưng dưới.',
    alternatives: ['bb-front-squat', 'db-reverse-lunge'],
  },
  {
    id: 'bb-front-squat',
    name: 'Barbell Squat (Squat thanh tạ đòn)',
    primary: 'Đùi trước',
    secondary: ['Mông', 'Đùi sau', 'Bụng'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Nâng cao',
    pattern: 'squat',
    steps: [
      'Đặt thanh tạ đòn ngang trước vai hoặc sau lưng trên (an toàn khi tự nâng).',
      'Gồng cơ lõi, hạ mông xuống sâu ít nhất song song sàn.',
      'Đẩy đều cả bàn chân đứng thẳng lên.',
    ],
    breathing: 'Hít sâu giữ áp lực ổ bụng khi hạ, thở ra khi vượt điểm khó.',
    mistakes: 'Nhón gót chân hoặc nghiêng người quá sâu về trước.',
    alternatives: ['db-goblet-squat'],
  },
  {
    id: 'db-reverse-lunge',
    name: 'Dumbbell Reverse Lunge (Bước lùi chùng chân cầm tạ)',
    primary: 'Đùi trước',
    secondary: ['Mông', 'Đùi sau'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'squat',
    steps: [
      'Cầm hai tạ đơn hai bên hông, đứng thẳng.',
      'Bước dài một chân ra sau và hạ đầu gối gần chạm sàn.',
      'Đạp mạnh chân trước để trở về tư thế đứng.',
    ],
    breathing: 'Hít vào khi bước lùi hạ xuống, thở ra khi đứng lên.',
    mistakes: 'Thân người đổ sấp về trước; mất thăng bằng ngang.',
    alternatives: ['db-goblet-squat'],
  },
  {
    id: 'db-rdl',
    name: 'Dumbbell Romanian Deadlift (RDL tạ đơn)',
    primary: 'Đùi sau',
    secondary: ['Mông', 'Lưng', 'Cẳng tay'],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Trung cấp',
    pattern: 'rdl',
    steps: [
      'Đứng thẳng cầm hai tạ đơn sát đùi trước.',
      'Hơi cong nhẹ gối, đẩy hông thẳng ra sau và hạ tạ sát dọc theo cẳng chân.',
      'Dừng khi đùi sau căng tối đa (lưng vẫn thẳng hoàn toàn).',
      'Siết mông đẩy hông về trước đứng thẳng lên.',
    ],
    breathing: 'Hít sâu trước khi gập hông, thở ra khi đứng thẳng.',
    mistakes: 'Cong lưng dưới; để tạ rời xa cẳng chân.',
    alternatives: ['bb-rdl'],
  },
  {
    id: 'bb-rdl',
    name: 'Barbell Romanian Deadlift (RDL thanh tạ đòn)',
    primary: 'Đùi sau',
    secondary: ['Mông', 'Lưng'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Trung cấp',
    pattern: 'rdl',
    steps: [
      'Cầm thanh tạ đòn rộng bằng vai, sát đùi.',
      'Đẩy hông ra sau, trượt thanh tạ dọc đùi và ống chân.',
      'Kéo lên bằng lực siết mông và đùi sau.',
    ],
    breathing: 'Hít sâu khi hạ, thở ra khi đứng lên.',
    mistakes: 'Biến thành bài squat (gập gối quá nhiều).',
    alternatives: ['db-rdl'],
  },
  {
    id: 'bb-glute-bridge',
    name: 'Barbell Floor Glute Bridge (Đẩy hông thanh đòn trên sàn)',
    primary: 'Mông',
    secondary: ['Đùi sau', 'Bụng'],
    equipment: 'Thanh nối tạ đòn (≤40kg)',
    difficulty: 'Cơ bản',
    pattern: 'floor-press',
    steps: [
      'Nằm ngửa trên sàn, đặt thanh tạ đòn (hoặc tạ đơn nặng) ngang xương hông.',
      'Co gối để bàn chân gần mông.',
      'Đạp gót chân đẩy mạnh hông lên cao tạo đường thẳng từ vai đến gối, siết mông 1–2 giây.',
      'Hạ chậm xuống gần chạm sàn.',
    ],
    breathing: 'Thở ra khi đẩy hông lên, hít vào khi hạ.',
    mistakes: 'Đẩy bằng lưng dưới thay vì siết mông.',
    alternatives: ['db-rdl'],
  },
  {
    id: 'db-calf-raise',
    name: 'Standing Dumbbell Calf Raise (Nhón bắp chân cầm tạ)',
    primary: 'Bắp chân',
    secondary: [],
    equipment: 'Tạ đơn (≤20kg/quả)',
    difficulty: 'Cơ bản',
    pattern: 'overhead-press',
    steps: [
      'Đứng thẳng cầm hai tạ đơn hai bên.',
      'Nhón cao gót chân hết cỡ, giữ 1 giây ở đỉnh.',
      'Hạ chậm kiểm soát về sàn.',
    ],
    breathing: 'Thở ra khi nhón lên, hít vào khi hạ.',
    mistakes: 'Nhấp quá nhanh dùng lực đàn hồi.',
    alternatives: [],
  },
  {
    id: 'cable-woodchopper',
    name: 'Cable High-to-Low Woodchopper (Chặt gỗ cáp trên xuống)',
    primary: 'Bụng',
    secondary: ['Vai'],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Trung cấp',
    pattern: 'cable-high-low',
    steps: [
      'Đặt cáp ở vị trí cao nhất, đứng ngang với máy cáp.',
      'Hai tay nắm tay cầm, kéo chéo từ trên vai xuống hông đối diện bằng lực xoay eo.',
      'Kiểm soát khi trả tay cầm lên lại.',
    ],
    breathing: 'Thở ra mạnh khi kéo chéo xuống, hít vào khi trả lên.',
    mistakes: 'Chỉ dùng tay kéo mà không xoay cơ lõi/hông.',
    alternatives: ['cable-kneeling-crunch'],
  },
  {
    id: 'cable-kneeling-crunch',
    name: 'Cable Kneeling Crunch (Quỳ gập bụng cáp trên xuống)',
    primary: 'Bụng',
    secondary: [],
    equipment: 'Cáp đơn (Trên xuống / Ngang)',
    difficulty: 'Trung cấp',
    pattern: 'cable-high-low',
    steps: [
      'Quỳ gối quay lưng hoặc đối diện cột cáp cao, hai tay giữ tay cầm sát hai bên thái dương.',
      'Cố định hông, cuộn tròn lưng trên kéo khuỷu tay hướng xuống đùi.',
      'Siết chặt cơ bụng 1 giây rồi trả lên chậm.',
    ],
    breathing: 'Thở ra mạnh khi cuộn bụng xuống, hít vào khi trả lên.',
    mistakes: 'Ngồi lùi mông ra sau thay vì cuộn cột sống bằng cơ bụng.',
    alternatives: ['cable-woodchopper'],
  },
];

const EXERCISE_MAP = Object.fromEntries(EXERCISES.map((ex) => [ex.id, ex]));

// ============================================================================
// WORKOUT TEMPLATES
// ============================================================================
const WORKOUT_TEMPLATES = [
  {
    id: 'upper-a',
    name: 'Upper Body A (Thân trên A)',
    subtitle: 'Ngực, Lưng, Vai, Tay sau • 45–55 phút',
    exercises: [
      { exerciseId: 'db-floor-press', targetSets: 4, targetReps: 10, targetWeight: 18 },
      { exerciseId: 'bb-bent-row', targetSets: 4, targetReps: 10, targetWeight: 32 },
      { exerciseId: 'db-overhead-press', targetSets: 3, targetReps: 10, targetWeight: 12 },
      { exerciseId: 'cable-chest-fly', targetSets: 3, targetReps: 12, targetWeight: 10 },
      { exerciseId: 'cable-tricep-pushdown', targetSets: 3, targetReps: 12, targetWeight: 14 },
    ],
  },
  {
    id: 'lower-a',
    name: 'Lower Body A (Thân dưới A)',
    subtitle: 'Đùi trước, Đùi sau, Mông, Bắp chân • 45 phút',
    exercises: [
      { exerciseId: 'bb-front-squat', targetSets: 4, targetReps: 10, targetWeight: 34 },
      { exerciseId: 'db-rdl', targetSets: 4, targetReps: 10, targetWeight: 18 },
      { exerciseId: 'bb-glute-bridge', targetSets: 3, targetReps: 12, targetWeight: 36 },
      { exerciseId: 'db-reverse-lunge', targetSets: 3, targetReps: 10, targetWeight: 12 },
      { exerciseId: 'db-calf-raise', targetSets: 3, targetReps: 15, targetWeight: 16 },
    ],
  },
  {
    id: 'full-body',
    name: 'Full Body Recomp (Toàn thân)',
    subtitle: 'Tối ưu đốt mỡ giữ cơ tại nhà • 50 phút',
    exercises: [
      { exerciseId: 'db-goblet-squat', targetSets: 3, targetReps: 12, targetWeight: 18 },
      { exerciseId: 'bb-floor-press', targetSets: 3, targetReps: 10, targetWeight: 34 },
      { exerciseId: 'db-single-row', targetSets: 3, targetReps: 12, targetWeight: 16 },
      { exerciseId: 'db-lateral-raise', targetSets: 3, targetReps: 15, targetWeight: 8 },
      { exerciseId: 'db-bicep-curl', targetSets: 3, targetReps: 12, targetWeight: 10 },
      { exerciseId: 'cable-woodchopper', targetSets: 3, targetReps: 12, targetWeight: 12 },
    ],
  },
];

// ============================================================================
// REALISTIC PRE-SEEDED DATA
// ============================================================================
const daysAgoISO = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString();
};

const SEED_WORKOUTS = [
  {
    id: 'seed-1',
    name: 'Upper Body A (Thân trên A)',
    date: daysAgoISO(12),
    completedAt: daysAgoISO(12),
    exercises: [
      {
        exerciseId: 'db-floor-press',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 16,
        sets: [
          { id: 's1', weight: 16, reps: 10, rir: 2, workSec: 38, restSec: 90, completed: true },
          { id: 's2', weight: 16, reps: 10, rir: 1, workSec: 40, restSec: 95, completed: true },
          { id: 's3', weight: 16, reps: 9, rir: 1, workSec: 42, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'bb-bent-row',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 30,
        sets: [
          { id: 's4', weight: 30, reps: 10, rir: 2, workSec: 35, restSec: 90, completed: true },
          { id: 's5', weight: 30, reps: 10, rir: 2, workSec: 37, restSec: 90, completed: true },
          { id: 's6', weight: 30, reps: 10, rir: 1, workSec: 40, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'db-overhead-press',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 10,
        sets: [
          { id: 's7', weight: 10, reps: 10, rir: 2, workSec: 34, restSec: 75, completed: true },
          { id: 's8', weight: 10, reps: 10, rir: 2, workSec: 36, restSec: 80, completed: true },
          { id: 's9', weight: 10, reps: 9, rir: 1, workSec: 38, restSec: 75, completed: true },
        ],
      },
      {
        exerciseId: 'cable-tricep-pushdown',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 12,
        sets: [
          { id: 's10', weight: 12, reps: 12, rir: 2, workSec: 32, restSec: 60, completed: true },
          { id: 's11', weight: 12, reps: 12, rir: 1, workSec: 35, restSec: 60, completed: true },
          { id: 's12', weight: 12, reps: 11, rir: 1, workSec: 36, restSec: 60, completed: true },
        ],
      },
    ],
  },
  {
    id: 'seed-2',
    name: 'Lower Body A (Thân dưới A)',
    date: daysAgoISO(9),
    completedAt: daysAgoISO(9),
    exercises: [
      {
        exerciseId: 'bb-front-squat',
        targetSets: 4,
        targetReps: 10,
        targetWeight: 32,
        sets: [
          { id: 's21', weight: 32, reps: 10, rir: 2, workSec: 44, restSec: 110, completed: true },
          { id: 's22', weight: 32, reps: 10, rir: 2, workSec: 46, restSec: 115, completed: true },
          { id: 's23', weight: 32, reps: 9, rir: 1, workSec: 48, restSec: 120, completed: true },
          { id: 's24', weight: 32, reps: 9, rir: 1, workSec: 47, restSec: 110, completed: true },
        ],
      },
      {
        exerciseId: 'db-rdl',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 16,
        sets: [
          { id: 's25', weight: 16, reps: 10, rir: 2, workSec: 42, restSec: 90, completed: true },
          { id: 's26', weight: 16, reps: 10, rir: 2, workSec: 44, restSec: 90, completed: true },
          { id: 's27', weight: 16, reps: 10, rir: 1, workSec: 45, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'bb-glute-bridge',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 34,
        sets: [
          { id: 's28', weight: 34, reps: 12, rir: 2, workSec: 40, restSec: 75, completed: true },
          { id: 's29', weight: 34, reps: 12, rir: 2, workSec: 41, restSec: 75, completed: true },
          { id: 's30', weight: 34, reps: 12, rir: 1, workSec: 42, restSec: 75, completed: true },
        ],
      },
      {
        exerciseId: 'db-calf-raise',
        targetSets: 3,
        targetReps: 15,
        targetWeight: 14,
        sets: [
          { id: 's31', weight: 14, reps: 15, rir: 2, workSec: 36, restSec: 60, completed: true },
          { id: 's32', weight: 14, reps: 15, rir: 1, workSec: 38, restSec: 60, completed: true },
          { id: 's33', weight: 14, reps: 14, rir: 1, workSec: 39, restSec: 60, completed: true },
        ],
      },
    ],
  },
  {
    id: 'seed-3',
    name: 'Full Body Recomp (Toàn thân)',
    date: daysAgoISO(5),
    completedAt: daysAgoISO(5),
    exercises: [
      {
        exerciseId: 'db-goblet-squat',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 18,
        sets: [
          { id: 's41', weight: 18, reps: 12, rir: 2, workSec: 42, restSec: 90, completed: true },
          { id: 's42', weight: 18, reps: 12, rir: 1, workSec: 45, restSec: 95, completed: true },
          { id: 's43', weight: 18, reps: 11, rir: 1, workSec: 46, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'bb-floor-press',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 34,
        sets: [
          { id: 's44', weight: 34, reps: 10, rir: 2, workSec: 39, restSec: 90, completed: true },
          { id: 's45', weight: 34, reps: 10, rir: 1, workSec: 41, restSec: 95, completed: true },
          { id: 's46', weight: 34, reps: 9, rir: 1, workSec: 43, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'db-single-row',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 16,
        sets: [
          { id: 's47', weight: 16, reps: 12, rir: 2, workSec: 44, restSec: 75, completed: true },
          { id: 's48', weight: 16, reps: 12, rir: 2, workSec: 45, restSec: 75, completed: true },
          { id: 's49', weight: 16, reps: 12, rir: 1, workSec: 46, restSec: 75, completed: true },
        ],
      },
      {
        exerciseId: 'cable-woodchopper',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 12,
        sets: [
          { id: 's50', weight: 12, reps: 12, rir: 2, workSec: 35, restSec: 60, completed: true },
          { id: 's51', weight: 12, reps: 12, rir: 2, workSec: 36, restSec: 60, completed: true },
          { id: 's52', weight: 12, reps: 12, rir: 1, workSec: 38, restSec: 60, completed: true },
        ],
      },
    ],
  },
  {
    id: 'seed-4',
    name: 'Upper Body A (Thân trên A)',
    date: daysAgoISO(2),
    completedAt: daysAgoISO(2),
    exercises: [
      {
        exerciseId: 'db-floor-press',
        targetSets: 4,
        targetReps: 10,
        targetWeight: 18,
        sets: [
          { id: 's61', weight: 18, reps: 10, rir: 2, workSec: 40, restSec: 90, completed: true },
          { id: 's62', weight: 18, reps: 10, rir: 1, workSec: 42, restSec: 95, completed: true },
          { id: 's63', weight: 18, reps: 10, rir: 1, workSec: 43, restSec: 95, completed: true },
          { id: 's64', weight: 18, reps: 9, rir: 0, workSec: 45, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'bb-bent-row',
        targetSets: 4,
        targetReps: 10,
        targetWeight: 32,
        sets: [
          { id: 's65', weight: 32, reps: 10, rir: 2, workSec: 38, restSec: 90, completed: true },
          { id: 's66', weight: 32, reps: 10, rir: 2, workSec: 39, restSec: 90, completed: true },
          { id: 's67', weight: 32, reps: 10, rir: 1, workSec: 40, restSec: 95, completed: true },
          { id: 's68', weight: 32, reps: 10, rir: 1, workSec: 41, restSec: 90, completed: true },
        ],
      },
      {
        exerciseId: 'db-overhead-press',
        targetSets: 3,
        targetReps: 10,
        targetWeight: 12,
        sets: [
          { id: 's69', weight: 12, reps: 10, rir: 2, workSec: 36, restSec: 80, completed: true },
          { id: 's70', weight: 12, reps: 10, rir: 1, workSec: 37, restSec: 85, completed: true },
          { id: 's71', weight: 12, reps: 9, rir: 1, workSec: 39, restSec: 80, completed: true },
        ],
      },
      {
        exerciseId: 'cable-chest-fly',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 10,
        sets: [
          { id: 's72', weight: 10, reps: 12, rir: 2, workSec: 36, restSec: 60, completed: true },
          { id: 's73', weight: 10, reps: 12, rir: 2, workSec: 37, restSec: 60, completed: true },
          { id: 's74', weight: 10, reps: 12, rir: 1, workSec: 38, restSec: 60, completed: true },
        ],
      },
      {
        exerciseId: 'cable-tricep-pushdown',
        targetSets: 3,
        targetReps: 12,
        targetWeight: 14,
        sets: [
          { id: 's75', weight: 14, reps: 12, rir: 2, workSec: 34, restSec: 60, completed: true },
          { id: 's76', weight: 14, reps: 12, rir: 1, workSec: 35, restSec: 60, completed: true },
          { id: 's77', weight: 14, reps: 12, rir: 1, workSec: 37, restSec: 60, completed: true },
        ],
      },
    ],
  },
];

const INITIAL_PROFILE = {
  name: 'Vận động viên FORGE',
  weight: 82,
  goal: 'Body Recomposition (Tăng cơ, Giảm mỡ)',
  level: 'Intermediate',
  weightHistory: [
    { date: daysAgoISO(14).slice(0, 10), weight: 82.8 },
    { date: daysAgoISO(10).slice(0, 10), weight: 82.5 },
    { date: daysAgoISO(6).slice(0, 10), weight: 82.2 },
    { date: daysAgoISO(1).slice(0, 10), weight: 82.0 },
  ],
  measurements: {
    chest: 101,
    waist: 84,
    arms: 36.5,
    thighs: 59,
  },
  sorenessNote: '',
  fatigueLevel: 3,
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================
const formatTime = (sec) => {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
};

const formatDateVN = (iso) => {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return iso;
  }
};

const calc1RM = (weight, reps) => {
  if (!weight || !reps) return 0;
  if (reps === 1) return weight;
  return Math.round(weight * (1 + reps / 30) * 10) / 10;
};

const analyzeWorkout = (workout, userWeight = 82, allWorkouts = []) => {
  if (!workout) return null;

  let totalWorkSec = 0;
  let totalRestSec = 0;
  let totalSetsCompleted = 0;
  let totalTargetSets = 0;
  let totalReps = 0;
  let totalVolume = 0;
  let rirSum = 0;
  let rirCount = 0;
  const muscleVolume = {};
  const exerciseBreakdown = [];

  workout.exercises.forEach((exItem) => {
    const meta = EXERCISE_MAP[exItem.exerciseId];
    totalTargetSets += exItem.targetSets || exItem.sets.length;
    let exVol = 0;
    let exReps = 0;
    let exCompletedSets = 0;
    let exMaxW = 0;
    let exWorkSec = 0;
    let exRestSec = 0;
    let exRirSum = 0;
    let exRirCount = 0;

    exItem.sets.forEach((set) => {
      if (set.completed) {
        const w = Number(set.weight) || 0;
        const r = Number(set.reps) || 0;
        const vol = w * r;
        totalSetsCompleted += 1;
        exCompletedSets += 1;
        totalReps += r;
        exReps += r;
        totalVolume += vol;
        exVol += vol;
        totalWorkSec += Number(set.workSec) || 0;
        totalRestSec += Number(set.restSec) || 0;
        exWorkSec += Number(set.workSec) || 0;
        exRestSec += Number(set.restSec) || 0;
        if (w > exMaxW) exMaxW = w;
        if (set.rir !== undefined && set.rir !== '') {
          rirSum += Number(set.rir);
          rirCount += 1;
          exRirSum += Number(set.rir);
          exRirCount += 1;
        }
        if (meta) {
          muscleVolume[meta.primary] = (muscleVolume[meta.primary] || 0) + vol;
          meta.secondary.forEach((sec) => {
            muscleVolume[sec] = (muscleVolume[sec] || 0) + Math.round(vol * 0.35);
          });
        }
      }
    });

    exerciseBreakdown.push({
      exerciseId: exItem.exerciseId,
      name: meta?.name || exItem.exerciseId,
      primary: meta?.primary || 'Khác',
      completedSets: exCompletedSets,
      targetSets: exItem.targetSets || exItem.sets.length,
      reps: exReps,
      volume: exVol,
      maxWeight: exMaxW,
      workSec: exWorkSec,
      restSec: exRestSec,
      avgRir: exRirCount ? Math.round((exRirSum / exRirCount) * 10) / 10 : null,
      best1RM: exItem.sets.reduce((best, s) => (s.completed ? Math.max(best, calc1RM(s.weight, s.reps)) : best), 0),
    });
  });

  const avgRir = rirCount ? rirSum / rirCount : 2;
  const intensityFactor = avgRir <= 1 ? 1.12 : avgRir <= 2 ? 1.0 : 0.9;
  const activeHours = totalWorkSec / 3600;
  const restHours = totalRestSec / 3600;
  const activeKcal = activeHours * (6.2 * intensityFactor) * userWeight;
  const restKcal = restHours * 1.8 * userWeight;
  const estimatedKcal = Math.round(activeKcal + restKcal);
  const kcalMin = Math.max(10, Math.round(estimatedKcal * 0.85));
  const kcalMax = Math.max(20, Math.round(estimatedKcal * 1.15));

  const completionRate = totalTargetSets > 0 ? Math.min(100, Math.round((totalSetsCompleted / totalTargetSets) * 100)) : 0;

  const priorWorkouts = allWorkouts
    .filter((w) => w.id !== workout.id && new Date(w.date) < new Date(workout.date))
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const prevSame = priorWorkouts.find((w) => w.name === workout.name) || priorWorkouts[0];

  let comparison = null;
  if (prevSame) {
    let prevVol = 0;
    let prevReps = 0;
    prevSame.exercises.forEach((e) =>
      e.sets.forEach((s) => {
        if (s.completed) {
          prevVol += (Number(s.weight) || 0) * (Number(s.reps) || 0);
          prevReps += Number(s.reps) || 0;
        }
      })
    );
    comparison = {
      prevName: prevSame.name,
      prevDate: prevSame.date,
      prevVolume: prevVol,
      volumeDeltaPct: prevVol > 0 ? Math.round(((totalVolume - prevVol) / prevVol) * 100) : 0,
      repsDelta: totalReps - prevReps,
    };
  }

  const recommendations = [];
  exerciseBreakdown.forEach((ex) => {
    if (ex.completedSets === 0) return;
    if (ex.avgRir !== null && ex.avgRir >= 2.5) {
      recommendations.push({
        type: 'increase',
        exercise: ex.name,
        message: `RIR trung bình ${ex.avgRir} (còn dư sức) → Buổi sau cân nhắc tăng +1–2 kg hoặc +1–2 reps mỗi hiệp.`,
      });
    } else if (ex.avgRir !== null && ex.avgRir <= 0.5) {
      recommendations.push({
        type: 'hold',
        exercise: ex.name,
        message: `RIR trung bình ${ex.avgRir} (gần sát ngưỡng thất bại) → Giữ nguyên mức tạ và chú ý kỹ thuật/thời gian nghỉ.`,
      });
    }
  });
  if (recommendations.length === 0) {
    recommendations.push({
      type: 'steady',
      exercise: 'Tổng thể buổi tập',
      message: 'Cường độ rất cân bằng (RIR ~1–2). Duy trì mức tải hiện tại và tập trung cải thiện 1 rep ở hiệp cuối.',
    });
  }

  return {
    totalWorkSec,
    totalRestSec,
    totalDurationSec: totalWorkSec + totalRestSec,
    totalExercises: workout.exercises.length,
    totalSetsCompleted,
    totalTargetSets,
    totalReps,
    totalVolume,
    avgRir: rirCount ? Math.round(avgRir * 10) / 10 : null,
    kcalMin,
    kcalMax,
    estimatedKcal,
    completionRate,
    muscleVolume,
    muscleChartData: Object.entries(muscleVolume)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value),
    exerciseBreakdown,
    comparison,
    recommendations,
  };
};

const calcMuscleRecovery = (workouts) => {
  const now = Date.now();
  const status = {};
  MUSCLE_GROUPS.forEach((m) => {
    status[m] = { percent: 100, lastTrainedDaysAgo: null, lastVolume: 0 };
  });

  const sorted = [...workouts].sort((a, b) => new Date(b.date) - new Date(a.date));
  sorted.forEach((w) => {
    const hoursAgo = (now - new Date(w.date).getTime()) / (1000 * 60 * 60);
    const daysAgo = Math.floor(hoursAgo / 24);
    w.exercises.forEach((exItem) => {
      const meta = EXERCISE_MAP[exItem.exerciseId];
      if (!meta) return;
      const vol = exItem.sets.reduce(
        (sum, s) => (s.completed ? sum + (Number(s.weight) || 0) * (Number(s.reps) || 0) : sum),
        0
      );
      if (vol === 0) return;
      const m = meta.primary;
      if (status[m].lastTrainedDaysAgo === null) {
        status[m].lastTrainedDaysAgo = daysAgo;
        status[m].lastVolume = vol;
        const neededHours = ['Đùi trước', 'Đùi sau', 'Lưng', 'Ngực', 'Mông'].includes(m) ? 72 : 48;
        status[m].percent = Math.min(100, Math.max(15, Math.round((hoursAgo / neededHours) * 100)));
      }
    });
  });

  return status;
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================
export default function App() {
  const [profile, setProfile] = useState(INITIAL_PROFILE);
  const [workouts, setWorkouts] = useState(SEED_WORKOUTS);
  const [activeWorkout, setActiveWorkout] = useState(null);
  const [customImages, setCustomImages] = useState({});
  const [weeklyPlan, setWeeklyPlan] = useState(DEFAULT_WEEKLY_PLAN);

  // Navigation & UI State
  const [activeTab, setActiveTab] = useState('dashboard');
  const [toast, setToast] = useState(null);
  const [selectedExerciseModal, setSelectedExerciseModal] = useState(null);
  const [reportModalWorkout, setReportModalWorkout] = useState(null);
  const [analyticsSelectedId, setAnalyticsSelectedId] = useState(null);
  const [editingPlanDay, setEditingPlanDay] = useState(null); // day id modal

  // Exercise Library Filters
  const [exSearch, setExSearch] = useState('');
  const [exMuscleFilter, setExMuscleFilter] = useState('Tất cả');
  const [exEquipFilter, setExEquipFilter] = useState('Tất cả');
  const [exDiffFilter, setExDiffFilter] = useState('Tất cả');

  // Strict 3-Step Timer State
  const [timerState, setTimerState] = useState({
    phase: 'idle',
    exIndex: null,
    setIndex: null,
    workSeconds: 0,
    restSeconds: 0,
  });
  const timerRef = useRef(null);

  const [newWeightInput, setNewWeightInput] = useState('');
  const [showAddExercisePicker, setShowAddExercisePicker] = useState(false);
  const [historyFilter, setHistoryFilter] = useState('all');
  const [confirmModal, setConfirmModal] = useState(null);

  const notify = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.profile) setProfile(parsed.profile);
        if (Array.isArray(parsed.workouts)) setWorkouts(parsed.workouts);
        if (parsed.activeWorkout) setActiveWorkout(parsed.activeWorkout);
      }
      const savedImgs = localStorage.getItem(CUSTOM_IMAGES_KEY);
      if (savedImgs) setCustomImages(JSON.parse(savedImgs));
      const savedPlan = localStorage.getItem(WEEKLY_PLAN_KEY);
      if (savedPlan) setWeeklyPlan(JSON.parse(savedPlan));
    } catch (e) {
      console.error('Lỗi đọc dữ liệu localStorage:', e);
    }
  }, []);

  // Auto-save customImages
  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_IMAGES_KEY, JSON.stringify(customImages));
    } catch (e) {
      console.error('Lỗi lưu ảnh tùy chỉnh:', e);
      notify('Bộ nhớ thiết bị gần đầy, hãy xóa bớt ảnh cũ.', 'error');
    }
  }, [customImages]);

  // Auto-save weeklyPlan
  useEffect(() => {
    try {
      localStorage.setItem(WEEKLY_PLAN_KEY, JSON.stringify(weeklyPlan));
    } catch (e) {
      console.error('Lỗi lưu lịch tuần:', e);
    }
  }, [weeklyPlan]);

  // Auto-save main state
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          profile,
          workouts,
          activeWorkout,
          savedAt: new Date().toISOString(),
        })
      );
    } catch (e) {
      console.error('Lỗi lưu localStorage:', e);
    }
  }, [profile, workouts, activeWorkout]);

  // Custom image upload
  const handleUploadExerciseImage = async (exerciseId, file) => {
    if (!file || !file.type.startsWith('image/')) {
      notify('Vui lòng chọn file hình ảnh hợp lệ.', 'error');
      return;
    }
    try {
      const compressedDataUrl = await compressImageFile(file, 480, 0.72);
      setCustomImages((prev) => ({ ...prev, [exerciseId]: compressedDataUrl }));
      notify('Đã cập nhật ảnh minh họa cá nhân!');
    } catch (err) {
      console.error('Lỗi nén ảnh:', err);
      notify('Không thể xử lý ảnh này, vui lòng thử ảnh khác.', 'error');
    }
  };

  const handleResetExerciseImage = (exerciseId) => {
    setCustomImages((prev) => {
      const next = { ...prev };
      delete next[exerciseId];
      return next;
    });
    notify('Đã khôi phục ảnh minh họa mặc định!');
  };

  // Live Timer Interval
  useEffect(() => {
    if (timerState.phase === 'working' || timerState.phase === 'resting') {
      timerRef.current = setInterval(() => {
        setTimerState((prev) => ({
          ...prev,
          workSeconds: prev.phase === 'working' ? prev.workSeconds + 1 : prev.workSeconds,
          restSeconds: prev.phase === 'resting' ? prev.restSeconds + 1 : prev.restSeconds,
        }));
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [timerState.phase]);

  // Derived Metrics
  const recoveryMap = useMemo(() => calcMuscleRecovery(workouts), [workouts]);
  const avgRecovery = useMemo(() => {
    const vals = Object.values(recoveryMap).map((v) => v.percent);
    return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
  }, [recoveryMap]);

  const weeklyStats = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = workouts.filter((w) => new Date(w.date).getTime() >= sevenDaysAgo);
    let vol = 0;
    recent.forEach((w) =>
      w.exercises.forEach((e) =>
        e.sets.forEach((s) => {
          if (s.completed) vol += (Number(s.weight) || 0) * (Number(s.reps) || 0);
        })
      )
    );
    return { count: recent.length, volume: vol };
  }, [workouts]);

  const prTable = useMemo(() => {
    const map = {};
    workouts.forEach((w) => {
      w.exercises.forEach((exItem) => {
        const meta = EXERCISE_MAP[exItem.exerciseId];
        if (!meta) return;
        exItem.sets.forEach((s) => {
          if (!s.completed) return;
          const weight = Number(s.weight) || 0;
          const reps = Number(s.reps) || 0;
          const est1RM = calc1RM(weight, reps);
          if (!map[exItem.exerciseId]) {
            map[exItem.exerciseId] = {
              exerciseId: exItem.exerciseId,
              name: meta.name,
              primary: meta.primary,
              maxWeight: weight,
              maxReps: reps,
              best1RM: est1RM,
              date: w.date,
            };
          } else {
            if (weight > map[exItem.exerciseId].maxWeight) map[exItem.exerciseId].maxWeight = weight;
            if (reps > map[exItem.exerciseId].maxReps) map[exItem.exerciseId].maxReps = reps;
            if (est1RM > map[exItem.exerciseId].best1RM) {
              map[exItem.exerciseId].best1RM = est1RM;
              map[exItem.exerciseId].date = w.date;
            }
          }
        });
      });
    });
    return Object.values(map).sort((a, b) => b.best1RM - a.best1RM);
  }, [workouts]);

  const latestWorkout = useMemo(() => {
    return [...workouts].sort((a, b) => new Date(b.date) - new Date(a.date))[0] || null;
  }, [workouts]);

  const volumeTrendData = useMemo(() => {
    return [...workouts]
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .map((w) => {
        let vol = 0;
        w.exercises.forEach((e) =>
          e.sets.forEach((s) => {
            if (s.completed) vol += (Number(s.weight) || 0) * (Number(s.reps) || 0);
          })
        );
        return {
          name: formatDateVN(w.date).slice(0, 5),
          workout: w.name,
          volume: vol,
        };
      });
  }, [workouts]);

  // ============================================================================
  // START WORKOUT FROM WEEKLY PLAN DAY
  // ============================================================================
  const startWorkoutFromPlanDay = (dayId) => {
    const plan = weeklyPlan[dayId];
    const dayObj = DAYS_OF_WEEK.find((d) => d.id === dayId);
    if (!plan || plan.isRest || !plan.muscles || plan.muscles.length === 0) {
      notify('Ngày này đang đặt là ngày nghỉ. Hãy chỉnh sửa để thêm nhóm cơ!', 'error');
      return;
    }
    // Auto-pick up to 2 exercises per selected muscle group
    const chosenIds = new Set();
    const chosenExercises = [];
    plan.muscles.forEach((muscle) => {
      const matches = EXERCISES.filter((ex) => ex.primary === muscle && !chosenIds.has(ex.id)).slice(0, 2);
      matches.forEach((m) => {
        chosenIds.add(m.id);
        chosenExercises.push(m);
      });
    });

    const session = {
      id: `w-${Date.now()}`,
      name: `${plan.name || dayObj?.label || 'Buổi tập'} (${plan.muscles.join(', ')})`,
      date: new Date().toISOString(),
      exercises: chosenExercises.map((ex, i) => ({
        exerciseId: ex.id,
        targetSets: 3,
        targetReps: 10,
        targetWeight: ex.equipment.includes('Thanh nối') ? 26 : 12,
        sets: [1, 2, 3].map((k) => ({
          id: `s-${Date.now()}-${i}-${k}`,
          weight: ex.equipment.includes('Thanh nối') ? 26 : 12,
          reps: 10,
          rir: 2,
          workSec: 0,
          restSec: 0,
          completed: false,
        })),
      })),
    };
    setActiveWorkout(session);
    setTimerState({ phase: 'idle', exIndex: null, setIndex: null, workSeconds: 0, restSeconds: 0 });
    setActiveTab('workout');
    notify(`Đã tạo buổi tập từ lịch ${dayObj?.label}: ${session.name}`);
  };

  // ============================================================================
  // DELETE HISTORY HANDLERS
  // ============================================================================
  const deleteWorkoutById = (id) => {
    setWorkouts((prev) => prev.filter((w) => w.id !== id));
    if (analyticsSelectedId === id) setAnalyticsSelectedId(null);
    if (reportModalWorkout?.id === id) setReportModalWorkout(null);
    notify('Đã xóa buổi tập khỏi lịch sử!');
  };

  const clearAllWorkouts = () => {
    setWorkouts([]);
    setAnalyticsSelectedId(null);
    setReportModalWorkout(null);
    notify('Đã xóa toàn bộ lịch sử tập luyện!');
  };

  // ============================================================================
  // WORKOUT & STRICT 3-STEP TIMER HANDLERS
  // ============================================================================
  const startFromTemplate = (tpl) => {
    const session = {
      id: `w-${Date.now()}`,
      name: tpl.name,
      date: new Date().toISOString(),
      exercises: tpl.exercises.map((ex, i) => ({
        exerciseId: ex.exerciseId,
        targetSets: ex.targetSets,
        targetReps: ex.targetReps,
        targetWeight: ex.targetWeight,
        sets: Array.from({ length: ex.targetSets }).map((_, j) => ({
          id: `s-${Date.now()}-${i}-${j}`,
          weight: ex.targetWeight,
          reps: ex.targetReps,
          rir: 2,
          workSec: 0,
          restSec: 0,
          completed: false,
        })),
      })),
    };
    setActiveWorkout(session);
    setTimerState({ phase: 'idle', exIndex: null, setIndex: null, workSeconds: 0, restSeconds: 0 });
    setActiveTab('workout');
    notify(`Đã bắt đầu buổi tập: ${tpl.name}`);
  };

  const startEmptyWorkout = () => {
    const session = {
      id: `w-${Date.now()}`,
      name: `Buổi tập tùy chỉnh (${formatDateVN(new Date().toISOString())})`,
      date: new Date().toISOString(),
      exercises: [],
    };
    setActiveWorkout(session);
    setTimerState({ phase: 'idle', exIndex: null, setIndex: null, workSeconds: 0, restSeconds: 0 });
    setActiveTab('workout');
    notify('Đã tạo buổi tập mới. Hãy thêm bài tập!');
  };

  const handleStartSet = (exIdx, setIdx) => {
    setTimerState({ phase: 'working', exIndex: exIdx, setIndex: setIdx, workSeconds: 0, restSeconds: 0 });
  };

  const handleStartRest = (exIdx, setIdx) => {
    const recordedWork = timerState.workSeconds;
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.exercises[exIdx].sets[setIdx].workSec = recordedWork;
      return next;
    });
    setTimerState((prev) => ({ ...prev, phase: 'resting', restSeconds: 0 }));
  };

  const handleFinishRest = (exIdx, setIdx) => {
    const recordedWork = timerState.workSeconds;
    const recordedRest = timerState.restSeconds;
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      const setObj = next.exercises[exIdx].sets[setIdx];
      setObj.workSec = recordedWork || setObj.workSec;
      setObj.restSec = recordedRest;
      setObj.completed = true;
      return next;
    });
    setTimerState({ phase: 'idle', exIndex: null, setIndex: null, workSeconds: 0, restSeconds: 0 });
    notify('Đã lưu dữ liệu hiệp tập!');
  };

  const updateSetField = (exIdx, setIdx, field, value) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.exercises[exIdx].sets[setIdx][field] = value;
      return next;
    });
  };

  const addSetToExercise = (exIdx) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      const ex = next.exercises[exIdx];
      const lastSet = ex.sets[ex.sets.length - 1];
      ex.sets.push({
        id: `s-${Date.now()}`,
        weight: lastSet ? lastSet.weight : ex.targetWeight || 10,
        reps: lastSet ? lastSet.reps : ex.targetReps || 10,
        rir: 2,
        workSec: 0,
        restSec: 0,
        completed: false,
      });
      ex.targetSets = ex.sets.length;
      return next;
    });
  };

  const removeSetFromExercise = (exIdx, setIdx) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.exercises[exIdx].sets.splice(setIdx, 1);
      return next;
    });
  };

  const moveExercise = (exIdx, dir) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      const targetIdx = exIdx + dir;
      if (targetIdx < 0 || targetIdx >= next.exercises.length) return prev;
      const temp = next.exercises[exIdx];
      next.exercises[exIdx] = next.exercises[targetIdx];
      next.exercises[targetIdx] = temp;
      return next;
    });
  };

  const removeExercise = (exIdx) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.exercises.splice(exIdx, 1);
      return next;
    });
  };

  const addExerciseToWorkout = (ex) => {
    setActiveWorkout((prev) => {
      if (!prev) return prev;
      const next = structuredClone(prev);
      next.exercises.push({
        exerciseId: ex.id,
        targetSets: 3,
        targetReps: 10,
        targetWeight: ex.equipment.includes('Thanh nối') ? 24 : 10,
        sets: [1, 2, 3].map((k) => ({
          id: `s-${Date.now()}-${k}`,
          weight: ex.equipment.includes('Thanh nối') ? 24 : 10,
          reps: 10,
          rir: 2,
          workSec: 0,
          restSec: 0,
          completed: false,
        })),
      });
      return next;
    });
    setShowAddExercisePicker(false);
    notify(`Đã thêm ${ex.name}`);
  };

  const finishActiveWorkout = () => {
    if (!activeWorkout) return;
    const completed = { ...activeWorkout, completedAt: new Date().toISOString() };
    setWorkouts((prev) => [completed, ...prev]);
    setActiveWorkout(null);
    setTimerState({ phase: 'idle', exIndex: null, setIndex: null, workSeconds: 0, restSeconds: 0 });
    setReportModalWorkout(completed);
    notify('Đã lưu buổi tập và tạo báo cáo phân tích!');
  };

  // Export & Import JSON Backup (Includes customImages + weeklyPlan)
  const handleExportJSON = () => {
    const dataStr = JSON.stringify(
      { profile, workouts, customImages, weeklyPlan, exportedAt: new Date().toISOString() },
      null,
      2
    );
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `FORGE_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất file backup JSON (gồm lịch sử, lịch tuần & ảnh)!');
  };

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        if (parsed.profile && Array.isArray(parsed.workouts)) {
          setProfile(parsed.profile);
          setWorkouts(parsed.workouts);
          if (parsed.customImages && typeof parsed.customImages === 'object') {
            setCustomImages(parsed.customImages);
          }
          if (parsed.weeklyPlan && typeof parsed.weeklyPlan === 'object') {
            setWeeklyPlan(parsed.weeklyPlan);
          }
          notify('Khôi phục dữ liệu từ backup thành công!');
        } else {
          notify('File JSON không đúng định dạng FORGE.', 'error');
        }
      } catch {
        notify('Không thể đọc file JSON.', 'error');
      }
    };
    reader.readAsText(file);
  };

  const handleAddWeightLog = () => {
    const w = parseFloat(newWeightInput);
    if (!w || w < 30 || w > 250) {
      notify('Vui lòng nhập cân nặng hợp lệ (30–250 kg).', 'error');
      return;
    }
    const today = new Date().toISOString().slice(0, 10);
    setProfile((prev) => ({
      ...prev,
      weight: w,
      weightHistory: [...prev.weightHistory.filter((x) => x.date !== today), { date: today, weight: w }],
    }));
    setNewWeightInput('');
    notify(`Đã cập nhật cân nặng: ${w} kg`);
  };

  // Filtered Exercises
  const filteredExercises = useMemo(() => {
    return EXERCISES.filter((ex) => {
      const matchSearch =
        ex.name.toLowerCase().includes(exSearch.toLowerCase()) ||
        ex.primary.toLowerCase().includes(exSearch.toLowerCase());
      const matchMuscle = exMuscleFilter === 'Tất cả' || ex.primary === exMuscleFilter || ex.secondary.includes(exMuscleFilter);
      const matchEquip = exEquipFilter === 'Tất cả' || ex.equipment === exEquipFilter;
      const matchDiff = exDiffFilter === 'Tất cả' || ex.difficulty === exDiffFilter;
      return matchSearch && matchMuscle && matchEquip && matchDiff;
    });
  }, [exSearch, exMuscleFilter, exEquipFilter, exDiffFilter]);

  // Filtered History
  const filteredHistory = useMemo(() => {
    const now = Date.now();
    return [...workouts]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .filter((w) => {
        const diffDays = (now - new Date(w.date).getTime()) / (1000 * 60 * 60 * 24);
        if (historyFilter === 'week') return diffDays <= 7;
        if (historyFilter === 'month') return diffDays <= 30;
        return true;
      });
  }, [workouts, historyFilter]);

  const todayId = getTodayPlanId();
  const todayPlan = weeklyPlan[todayId];

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Tổng quan', short: 'Tổng quan', icon: LayoutDashboard },
    { id: 'workout', label: 'Buổi tập', short: 'Tập luyện', icon: Dumbbell },
    { id: 'exercises', label: 'Thư viện', short: 'Bài tập', icon: BookOpen },
    { id: 'analytics', label: 'Phân tích', short: 'Phân tích', icon: BarChart3 },
    { id: 'history', label: 'Lịch sử', short: 'Lịch sử', icon: History },
    { id: 'profile', label: 'Hồ sơ', short: 'Hồ sơ', icon: User },
  ];

  // ============================================================================
  // REUSABLE: WEEKLY PLANNER GRID
  // ============================================================================
  const renderWeeklyPlanner = (compact = false) => (
    <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#A3E635]" /> Lịch tập 1 tuần (T2 → CN)
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Chạm vào từng ngày để chọn nhóm cơ muốn tập hoặc đặt ngày nghỉ.
          </p>
        </div>
        {!compact && (
          <button
            onClick={() => {
              setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
              notify('Đã đặt lại lịch tuần mặc định.');
            }}
            className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 bg-[#1C2024] border border-[#262B31] px-3 py-1.5 rounded-lg"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Mặc định
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {DAYS_OF_WEEK.map((d) => {
          const item = weeklyPlan[d.id] || { name: 'Nghỉ', muscles: [], isRest: true };
          const isToday = d.id === todayId;
          return (
            <div
              key={d.id}
              onClick={() => setEditingPlanDay(d.id)}
              className={`rounded-xl p-3 border cursor-pointer transition flex flex-col justify-between min-h-[116px] ${
                isToday
                  ? 'bg-[#A3E635]/10 border-[#A3E635]'
                  : item.isRest
                  ? 'bg-[#0F1215] border-[#262B31] hover:border-zinc-500'
                  : 'bg-[#1C2024] border-[#262B31] hover:border-[#A3E635]/60'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className={`text-xs font-bold ${isToday ? 'text-[#A3E635]' : 'text-zinc-300'}`}>
                    {d.label}
                  </span>
                  {isToday && (
                    <span className="text-[9px] font-bold bg-[#A3E635] text-black px-1.5 py-0.5 rounded-full">
                      Hôm nay
                    </span>
                  )}
                </div>
                <div className="text-xs font-semibold text-white line-clamp-2">
                  {item.isRest ? 'Nghỉ phục hồi' : item.name || item.muscles.join(', ') || 'Chưa đặt'}
                </div>
                {!item.isRest && item.muscles.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {item.muscles.slice(0, 3).map((m) => (
                      <span
                        key={m}
                        className="text-[9px] bg-[#0B0D0F] text-[#A3E635] border border-[#262B31] px-1.5 py-0.5 rounded"
                      >
                        {m}
                      </span>
                    ))}
                    {item.muscles.length > 3 && (
                      <span className="text-[9px] text-zinc-400">+{item.muscles.length - 3}</span>
                    )}
                  </div>
                )}
              </div>

              {!item.isRest && item.muscles.length > 0 && !compact && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    startWorkoutFromPlanDay(d.id);
                  }}
                  className="mt-2.5 w-full bg-[#A3E635]/15 hover:bg-[#A3E635] text-[#A3E635] hover:text-black text-[10px] font-bold py-1.5 rounded-lg transition"
                >
                  Tập lịch này
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ============================================================================
  // RENDER: DASHBOARD
  // ============================================================================
  const renderDashboard = () => (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-[#14171A] border border-[#262B31] rounded-2xl p-6">
        <div>
          <div className="flex items-center gap-2 text-[#A3E635] text-xs font-semibold uppercase tracking-wider mb-1">
            <Zap className="w-4 h-4" /> FORGE • Personal Workout Assistant
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Xin chào, sẵn sàng bứt phá hôm nay?</h1>
          <p className="text-sm text-zinc-400 mt-1">
            {todayPlan && !todayPlan.isRest
              ? `Hôm nay theo lịch: ${todayPlan.name} (${todayPlan.muscles.join(', ')})`
              : 'Hôm nay theo lịch: Nghỉ phục hồi'}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {activeWorkout ? (
            <button
              onClick={() => setActiveTab('workout')}
              className="flex items-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-5 py-3 rounded-xl transition shadow-lg shadow-lime-400/20"
            >
              <Play className="w-4 h-4 fill-current" /> Tiếp tục buổi tập
            </button>
          ) : todayPlan && !todayPlan.isRest && todayPlan.muscles.length > 0 ? (
            <button
              onClick={() => startWorkoutFromPlanDay(todayId)}
              className="flex items-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-5 py-3 rounded-xl transition shadow-lg shadow-lime-400/20"
            >
              <Play className="w-4 h-4 fill-current" /> Tập theo lịch hôm nay
            </button>
          ) : (
            <button
              onClick={() => startFromTemplate(WORKOUT_TEMPLATES[0])}
              className="flex items-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-5 py-3 rounded-xl transition shadow-lg shadow-lime-400/20"
            >
              <Play className="w-4 h-4 fill-current" /> Bắt đầu nhanh
            </button>
          )}
          <button
            onClick={() => setActiveTab('workout')}
            className="flex items-center gap-2 bg-[#1C2024] hover:bg-[#262B31] text-white border border-[#262B31] font-medium px-4 py-3 rounded-xl transition"
          >
            <Calendar className="w-4 h-4" /> Lên lịch tuần
          </button>
        </div>
      </div>

      {/* Weekly Planner Preview on Dashboard */}
      {renderWeeklyPlanner(true)}

      {/* Key Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Volume 7 ngày</span>
            <TrendingUp className="w-4 h-4 text-[#A3E635]" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {weeklyStats.volume.toLocaleString('vi-VN')} <span className="text-xs text-zinc-400 font-normal">kg</span>
          </div>
          <div className="text-xs text-[#A3E635] mt-1">Từ dữ liệu thực tế</div>
        </div>

        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Buổi tập tuần này</span>
            <CheckCircle2 className="w-4 h-4 text-[#A3E635]" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {weeklyStats.count} <span className="text-xs text-zinc-400 font-normal">buổi</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">Tổng đã lưu: {workouts.length} buổi</div>
        </div>

        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Cân nặng hiện tại</span>
            <Scale className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-2xl font-bold text-white tabular-nums">
            {profile.weight} <span className="text-xs text-zinc-400 font-normal">kg</span>
          </div>
          <div className="text-xs text-zinc-400 mt-1">Mục tiêu: Body Recomp</div>
        </div>

        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
          <div className="flex items-center justify-between text-zinc-400 text-xs mb-2">
            <span>Điểm phục hồi TB</span>
            <HeartPulse className="w-4 h-4 text-[#A3E635]" />
          </div>
          <div className="text-2xl font-bold text-[#A3E635] tabular-nums">{avgRecovery}%</div>
          <div className="text-xs text-zinc-400 mt-1">Sẵn sàng tập nặng</div>
        </div>
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#A3E635]" /> Giáo án đề xuất (Tương thích thiết bị nhà)
            </h2>
            <span className="text-xs bg-[#1C2024] border border-[#262B31] text-zinc-300 px-2.5 py-1 rounded-full">
              Tạ đơn ≤20kg • Đòn ≤40kg • Cáp đơn
            </span>
          </div>
          <div className="space-y-3">
            {WORKOUT_TEMPLATES.map((tpl) => (
              <div
                key={tpl.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#1C2024] border border-[#262B31] hover:border-[#A3E635]/50 rounded-xl p-4 transition"
              >
                <div>
                  <h3 className="font-semibold text-white">{tpl.name}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">{tpl.subtitle}</p>
                </div>
                <button
                  onClick={() => startFromTemplate(tpl)}
                  className="bg-[#A3E635]/15 hover:bg-[#A3E635] text-[#A3E635] hover:text-black font-semibold text-sm px-4 py-2 rounded-lg transition shrink-0"
                >
                  Tập ngay
                </button>
              </div>
            ))}
          </div>

          {latestWorkout && (
            <div className="mt-5 pt-5 border-t border-[#262B31] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs text-zinc-400">Buổi tập gần nhất</div>
                <div className="text-sm font-semibold text-white">
                  {latestWorkout.name} • {formatDateVN(latestWorkout.date)}
                </div>
              </div>
              <button
                onClick={() => setReportModalWorkout(latestWorkout)}
                className="text-sm text-[#A3E635] hover:underline flex items-center gap-1"
              >
                Xem phân tích sau tập <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
          <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-[#A3E635]" /> Phục hồi nhóm cơ
          </h2>
          <div className="space-y-3">
            {MUSCLE_GROUPS.slice(0, 9).map((m) => {
              const info = recoveryMap[m];
              const color =
                info.percent >= 85 ? 'bg-[#A3E635]' : info.percent >= 55 ? 'bg-amber-400' : 'bg-rose-500';
              return (
                <div key={m}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-zinc-300 font-medium">{m}</span>
                    <span className="tabular-nums text-zinc-400">
                      {info.percent}%{' '}
                      {info.lastTrainedDaysAgo !== null ? `(${info.lastTrainedDaysAgo}n trước)` : '(Sẵn sàng)'}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#1C2024] rounded-full overflow-hidden">
                    <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${info.percent}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent PRs */}
      {prTable.length > 0 && (
        <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-[#A3E635]" /> Kỷ lục cá nhân (PR) nổi bật
            </h2>
            <button onClick={() => setActiveTab('history')} className="text-xs text-[#A3E635] hover:underline">
              Xem tất cả PR
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {prTable.slice(0, 3).map((pr) => (
              <div key={pr.exerciseId} className="bg-[#1C2024] border border-[#262B31] rounded-xl p-4">
                <div className="text-xs text-[#A3E635] font-medium mb-1">{pr.primary}</div>
                <div className="text-sm font-semibold text-white truncate">{pr.name}</div>
                <div className="mt-2 flex items-baseline justify-between">
                  <span className="text-xl font-bold text-white tabular-nums">{pr.maxWeight} kg</span>
                  <span className="text-xs text-zinc-400 tabular-nums">1RM ước tính: {pr.best1RM} kg</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  // ============================================================================
  // RENDER: WORKOUT (WITH WEEKLY PLANNER + ACTIVE SESSION)
  // ============================================================================
  const renderWorkout = () => {
    if (!activeWorkout) {
      return (
        <div className="space-y-6">
          <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-6 text-center md:text-left flex flex-col md:flex-row items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">Bắt đầu buổi tập</h1>
              <p className="text-sm text-zinc-400 mt-1">
                Lên lịch tập cả tuần bên dưới, chọn giáo án có sẵn hoặc tạo buổi tập trống.
              </p>
            </div>
            <button
              onClick={startEmptyWorkout}
              className="flex items-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-5 py-3 rounded-xl transition"
            >
              <Plus className="w-5 h-5" /> Tạo buổi tập trống
            </button>
          </div>

          {/* Full Weekly Planner */}
          {renderWeeklyPlanner(false)}

          <div>
            <h2 className="text-lg font-bold text-white mb-3">Giáo án có sẵn</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {WORKOUT_TEMPLATES.map((tpl) => (
                <div key={tpl.id} className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5 flex flex-col justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">{tpl.name}</h3>
                    <p className="text-xs text-zinc-400 mt-1 mb-4">{tpl.subtitle}</p>
                    <ul className="space-y-1.5 mb-5">
                      {tpl.exercises.map((ex, i) => (
                        <li key={i} className="text-xs text-zinc-300 flex justify-between">
                          <span className="truncate pr-2">{EXERCISE_MAP[ex.exerciseId]?.name}</span>
                          <span className="text-zinc-500 tabular-nums shrink-0">
                            {ex.targetSets}×{ex.targetReps}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <button
                    onClick={() => startFromTemplate(tpl)}
                    className="w-full bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold py-2.5 rounded-xl transition flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" /> Bắt đầu giáo án này
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    const totalSetsDone = activeWorkout.exercises.reduce(
      (sum, ex) => sum + ex.sets.filter((s) => s.completed).length,
      0
    );
    const totalSetsAll = activeWorkout.exercises.reduce((sum, ex) => sum + ex.sets.length, 0);

    return (
      <div className="space-y-5">
        <div className="bg-[#14171A] border border-[#A3E635]/40 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="text-xs text-[#A3E635] font-semibold uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#A3E635] animate-pulse" /> Đang tập luyện • Tự động lưu offline
            </div>
            <input
              type="text"
              value={activeWorkout.name}
              onChange={(e) => setActiveWorkout({ ...activeWorkout, name: e.target.value })}
              className="mt-1 bg-transparent text-xl md:text-2xl font-bold text-white border-b border-transparent focus:border-[#A3E635] outline-none w-full"
            />
            <div className="text-xs text-zinc-400 mt-1 tabular-nums">
              Tiến độ: {totalSetsDone}/{totalSetsAll} hiệp đã hoàn thành
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setShowAddExercisePicker(true)}
              className="flex items-center gap-1.5 bg-[#1C2024] hover:bg-[#262B31] text-white border border-[#262B31] text-sm font-medium px-4 py-2.5 rounded-xl"
            >
              <Plus className="w-4 h-4" /> Thêm bài
            </button>
            <button
              onClick={() =>
                setConfirmModal({
                  title: 'Kết thúc buổi tập?',
                  message: 'Toàn bộ các hiệp đã hoàn thành sẽ được lưu vào lịch sử và mở ngay báo cáo phân tích sau tập.',
                  confirmText: 'Kết thúc & Xem báo cáo',
                  onConfirm: () => {
                    finishActiveWorkout();
                    setConfirmModal(null);
                  },
                })
              }
              className="flex items-center gap-1.5 bg-[#A3E635] hover:bg-[#84CC16] text-black text-sm font-bold px-4 py-2.5 rounded-xl"
            >
              <CheckCircle2 className="w-4 h-4" /> KẾT THÚC BUỔI TẬP
            </button>
          </div>
        </div>

        {timerState.phase !== 'idle' && (
          <div className="sticky top-2 z-30 bg-[#1C2024] border-2 border-[#A3E635] rounded-2xl p-4 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`p-3 rounded-xl ${
                  timerState.phase === 'working' ? 'bg-[#A3E635] text-black' : 'bg-amber-400 text-black'
                }`}
              >
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  {timerState.phase === 'working' ? 'ĐANG ĐẾM THỜI GIAN TẬP (WORK)' : 'ĐANG ĐẾM THỜI GIAN NGHỈ (REST)'}
                </div>
                <div className="text-3xl font-bold text-white tabular-nums">
                  {formatTime(timerState.phase === 'working' ? timerState.workSeconds : timerState.restSeconds)}
                </div>
              </div>
            </div>
            <div>
              {timerState.phase === 'working' ? (
                <button
                  onClick={() => handleStartRest(timerState.exIndex, timerState.setIndex)}
                  className="w-full sm:w-auto bg-amber-400 hover:bg-amber-300 text-black font-bold px-6 py-3 rounded-xl transition"
                >
                  NGHỈ (Lưu thời gian tập)
                </button>
              ) : (
                <button
                  onClick={() => handleFinishRest(timerState.exIndex, timerState.setIndex)}
                  className="w-full sm:w-auto bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-6 py-3 rounded-xl transition"
                >
                  KẾT THÚC NGHỈ (Hoàn thành hiệp)
                </button>
              )}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {activeWorkout.exercises.length === 0 && (
            <div className="bg-[#14171A] border border-dashed border-[#262B31] rounded-2xl p-10 text-center text-zinc-400">
              Chưa có bài tập nào. Nhấn <strong className="text-white">“Thêm bài”</strong> để bắt đầu.
            </div>
          )}

          {activeWorkout.exercises.map((exItem, exIdx) => {
            const meta = EXERCISE_MAP[exItem.exerciseId];
            return (
              <div key={`${exItem.exerciseId}-${exIdx}`} className="bg-[#14171A] border border-[#262B31] rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-[#262B31] flex flex-wrap items-center justify-between gap-2 bg-[#181B20]">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-lg bg-[#A3E635]/15 text-[#A3E635] text-xs font-bold flex items-center justify-center shrink-0">
                      {exIdx + 1}
                    </span>
                    <ExerciseIllustration
                      pattern={meta?.pattern}
                      customImage={customImages[exItem.exerciseId]}
                      alt={meta?.name}
                      className="w-12 h-10 shrink-0 border border-[#262B31]"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-white truncate">{meta?.name || exItem.exerciseId}</h3>
                      <p className="text-xs text-zinc-400">
                        {meta?.primary} • {meta?.equipment}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => meta && setSelectedExerciseModal(meta)}
                      className="p-2 text-zinc-400 hover:text-[#A3E635]"
                      title="Xem hướng dẫn"
                    >
                      <Info className="w-4 h-4" />
                    </button>
                    <button onClick={() => moveExercise(exIdx, -1)} className="p-2 text-zinc-400 hover:text-white" title="Di chuyển lên">
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <button onClick={() => moveExercise(exIdx, 1)} className="p-2 text-zinc-400 hover:text-white" title="Di chuyển xuống">
                      <ChevronDown className="w-4 h-4" />
                    </button>
                    <button onClick={() => removeExercise(exIdx)} className="p-2 text-zinc-400 hover:text-rose-400" title="Bỏ bài tập">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="p-3 sm:p-4 overflow-x-auto">
                  <table className="w-full text-sm min-w-[540px]">
                    <thead>
                      <tr className="text-xs text-zinc-400 border-b border-[#262B31]">
                        <th className="text-left py-2 px-2">Hiệp</th>
                        <th className="text-left py-2 px-2">Tạ (kg)</th>
                        <th className="text-left py-2 px-2">Reps</th>
                        <th className="text-left py-2 px-2">RIR</th>
                        <th className="text-left py-2 px-2">Thời gian (Tập / Nghỉ)</th>
                        <th className="text-right py-2 px-2">Thao tác Timer 3 bước</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exItem.sets.map((set, setIdx) => {
                        const isActiveWorking =
                          timerState.phase === 'working' &&
                          timerState.exIndex === exIdx &&
                          timerState.setIndex === setIdx;
                        const isActiveResting =
                          timerState.phase === 'resting' &&
                          timerState.exIndex === exIdx &&
                          timerState.setIndex === setIdx;
                        return (
                          <tr
                            key={set.id}
                            className={`border-b border-[#262B31]/60 last:border-0 ${
                              set.completed ? 'bg-[#A3E635]/5' : ''
                            }`}
                          >
                            <td className="py-2.5 px-2 font-bold tabular-nums text-zinc-300">#{setIdx + 1}</td>
                            <td className="py-2.5 px-2">
                              <input
                                type="number"
                                step="0.5"
                                value={set.weight}
                                onChange={(e) => updateSetField(exIdx, setIdx, 'weight', e.target.value)}
                                className="w-20 bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-lg px-2 py-1.5 text-white tabular-nums outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-2">
                              <input
                                type="number"
                                value={set.reps}
                                onChange={(e) => updateSetField(exIdx, setIdx, 'reps', e.target.value)}
                                className="w-16 bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-lg px-2 py-1.5 text-white tabular-nums outline-none"
                              />
                            </td>
                            <td className="py-2.5 px-2">
                              <select
                                value={set.rir}
                                onChange={(e) => updateSetField(exIdx, setIdx, 'rir', e.target.value)}
                                className="w-16 bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-lg px-2 py-1.5 text-white tabular-nums outline-none"
                              >
                                {[0, 1, 2, 3, 4, 5].map((v) => (
                                  <option key={v} value={v}>
                                    {v}
                                  </option>
                                ))}
                              </select>
                            </td>
                            <td className="py-2.5 px-2 text-xs tabular-nums text-zinc-300">
                              {isActiveWorking ? (
                                <span className="text-[#A3E635] font-bold">Tập: {formatTime(timerState.workSeconds)}</span>
                              ) : isActiveResting ? (
                                <span className="text-amber-400 font-bold">Nghỉ: {formatTime(timerState.restSeconds)}</span>
                              ) : (
                                <span>
                                  {formatTime(set.workSec)} / {formatTime(set.restSec)}
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-2 text-right">
                              <div className="flex items-center justify-end gap-2">
                                {isActiveWorking ? (
                                  <button
                                    onClick={() => handleStartRest(exIdx, setIdx)}
                                    className="bg-amber-400 hover:bg-amber-300 text-black font-bold text-xs px-3 py-2 rounded-lg"
                                  >
                                    NGHỈ
                                  </button>
                                ) : isActiveResting ? (
                                  <button
                                    onClick={() => handleFinishRest(exIdx, setIdx)}
                                    className="bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold text-xs px-3 py-2 rounded-lg"
                                  >
                                    KẾT THÚC NGHỈ
                                  </button>
                                ) : set.completed ? (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#A3E635] bg-[#A3E635]/10 px-2.5 py-1.5 rounded-lg">
                                    <Check className="w-3.5 h-3.5" /> Đã xong
                                  </span>
                                ) : (
                                  <button
                                    disabled={timerState.phase !== 'idle'}
                                    onClick={() => handleStartSet(exIdx, setIdx)}
                                    className="bg-[#A3E635] hover:bg-[#84CC16] disabled:opacity-40 text-black font-bold text-xs px-3 py-2 rounded-lg transition"
                                  >
                                    BẮT ĐẦU TẬP
                                  </button>
                                )}
                                <button
                                  onClick={() => removeSetFromExercise(exIdx, setIdx)}
                                  className="p-1.5 text-zinc-500 hover:text-rose-400"
                                  title="Xóa hiệp"
                                >
                                  <Minus className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                  <button
                    onClick={() => addSetToExercise(exIdx)}
                    className="mt-3 text-xs text-[#A3E635] hover:bg-[#A3E635]/10 font-semibold px-3 py-2 rounded-lg inline-flex items-center gap-1 transition"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm hiệp
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ============================================================================
  // RENDER: EXERCISES LIBRARY
  // ============================================================================
  const renderExercises = () => (
    <div className="space-y-5">
      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Thư viện bài tập ({filteredExercises.length})</h1>
            <p className="text-xs text-zinc-400 mt-1">
              100% tương thích thiết bị tại nhà: 2 tạ đơn ≤20kg, thanh nối ≤40kg, cáp đơn (kéo trên xuống/ngang).
            </p>
          </div>
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm tên bài hoặc nhóm cơ..."
              value={exSearch}
              onChange={(e) => setExSearch(e.target.value)}
              className="w-full bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-xl pl-9 pr-3 py-2.5 text-sm text-white outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <select
            value={exMuscleFilter}
            onChange={(e) => setExMuscleFilter(e.target.value)}
            className="bg-[#0B0D0F] border border-[#262B31] rounded-xl px-3 py-2 text-sm text-white outline-none"
          >
            <option value="Tất cả">Tất cả nhóm cơ</option>
            {MUSCLE_GROUPS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <select
            value={exEquipFilter}
            onChange={(e) => setExEquipFilter(e.target.value)}
            className="bg-[#0B0D0F] border border-[#262B31] rounded-xl px-3 py-2 text-sm text-white outline-none"
          >
            <option value="Tất cả">Tất cả thiết bị</option>
            {EQUIPMENT_OPTIONS.map((eq) => (
              <option key={eq} value={eq}>
                {eq}
              </option>
            ))}
          </select>
          <select
            value={exDiffFilter}
            onChange={(e) => setExDiffFilter(e.target.value)}
            className="bg-[#0B0D0F] border border-[#262B31] rounded-xl px-3 py-2 text-sm text-white outline-none"
          >
            <option value="Tất cả">Tất cả độ khó</option>
            {DIFFICULTY_LEVELS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredExercises.map((ex) => (
          <div
            key={ex.id}
            onClick={() => setSelectedExerciseModal(ex)}
            className="bg-[#14171A] border border-[#262B31] hover:border-[#A3E635]/60 rounded-2xl p-4 cursor-pointer transition group relative"
          >
            <div className="relative mb-3">
              <ExerciseIllustration
                pattern={ex.pattern}
                customImage={customImages[ex.id]}
                alt={ex.name}
                className="w-full h-32"
              />
              <label
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2 right-2 bg-black/75 hover:bg-[#A3E635] hover:text-black text-white border border-white/15 backdrop-blur-sm text-[11px] font-semibold px-2.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition shadow-lg"
                title="Đổi ảnh từ thư viện"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Đổi ảnh</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadExerciseImage(ex.id, file);
                    e.target.value = '';
                  }}
                />
              </label>
              {customImages[ex.id] && (
                <span className="absolute top-2 left-2 bg-[#A3E635] text-black text-[10px] font-bold px-2 py-0.5 rounded-full shadow">
                  Ảnh cá nhân
                </span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="text-[11px] font-semibold bg-[#A3E635]/15 text-[#A3E635] px-2 py-0.5 rounded-full">
                {ex.primary}
              </span>
              <span className="text-[11px] text-zinc-400">{ex.difficulty}</span>
            </div>
            <h3 className="font-bold text-white text-sm group-hover:text-[#A3E635] transition">{ex.name}</h3>
            <p className="text-xs text-zinc-400 mt-1">{ex.equipment}</p>
          </div>
        ))}
      </div>
    </div>
  );

  // ============================================================================
  // RENDER: ANALYTICS
  // ============================================================================
  const renderAnalytics = () => {
    const selectedW = workouts.find((w) => w.id === analyticsSelectedId) || latestWorkout;
    const report = selectedW ? analyzeWorkout(selectedW, profile.weight, workouts) : null;

    return (
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
          <div>
            <h1 className="text-2xl font-bold text-white">Phân tích & Thống kê chuyên sâu</h1>
            <p className="text-xs text-zinc-400 mt-1">
              Toàn bộ số liệu được tính toán trực tiếp từ dữ liệu tập luyện thực tế đã lưu.
            </p>
          </div>
          {workouts.length > 0 && (
            <select
              value={selectedW?.id || ''}
              onChange={(e) => setAnalyticsSelectedId(e.target.value)}
              className="bg-[#0B0D0F] border border-[#262B31] rounded-xl px-3 py-2.5 text-sm text-white outline-none"
            >
              {workouts.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.name} ({formatDateVN(w.date)})
                </option>
              ))}
            </select>
          )}
        </div>

        {workouts.length === 0 ? (
          <div className="bg-[#14171A] border border-dashed border-[#262B31] rounded-2xl p-10 text-center text-zinc-400">
            Chưa có dữ liệu buổi tập nào để phân tích. Hãy hoàn thành 1 buổi tập để xem báo cáo!
          </div>
        ) : (
          <>
            <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
              <h2 className="text-lg font-bold text-white mb-4">Xu hướng Volume theo thời gian (kg)</h2>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={volumeTrendData}>
                    <CartesianGrid stroke="#262B31" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} />
                    <YAxis stroke="#9CA3AF" fontSize={12} />
                    <Tooltip
                      contentStyle={{ backgroundColor: '#14171A', borderColor: '#262B31', borderRadius: '0.75rem', color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="volume" stroke="#A3E635" strokeWidth={3} dot={{ r: 5, fill: '#A3E635' }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {report && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
                    <div className="text-xs text-zinc-400">Tổng Volume</div>
                    <div className="text-2xl font-bold text-white tabular-nums mt-1">
                      {report.totalVolume.toLocaleString('vi-VN')} kg
                    </div>
                    {report.comparison && (
                      <div
                        className={`text-xs mt-1 font-medium ${
                          report.comparison.volumeDeltaPct >= 0 ? 'text-[#A3E635]' : 'text-rose-400'
                        }`}
                      >
                        {report.comparison.volumeDeltaPct >= 0 ? '+' : ''}
                        {report.comparison.volumeDeltaPct}% so với buổi trước
                      </div>
                    )}
                  </div>

                  <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
                    <div className="text-xs text-zinc-400">Thời gian Tập / Nghỉ</div>
                    <div className="text-2xl font-bold text-white tabular-nums mt-1">
                      {formatTime(report.totalWorkSec)}{' '}
                      <span className="text-sm text-zinc-400 font-normal">/ {formatTime(report.totalRestSec)}</span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">Hoàn thành {report.completionRate}% kế hoạch</div>
                  </div>

                  <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4">
                    <div className="text-xs text-zinc-400">Tổng Hiệp / Reps</div>
                    <div className="text-2xl font-bold text-white tabular-nums mt-1">
                      {report.totalSetsCompleted} <span className="text-sm text-zinc-400 font-normal">hiệp</span> •{' '}
                      {report.totalReps} <span className="text-sm text-zinc-400 font-normal">reps</span>
                    </div>
                    <div className="text-xs text-zinc-400 mt-1">RIR trung bình: {report.avgRir ?? 'N/A'}</div>
                  </div>

                  <div className="bg-[#14171A] border border-[#A3E635]/40 rounded-2xl p-4">
                    <div className="text-xs text-zinc-400 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5 text-amber-400" /> Calo tiêu hao ước tính
                    </div>
                    <div className="text-2xl font-bold text-[#A3E635] tabular-nums mt-1">
                      {report.kcalMin}–{report.kcalMax} kcal
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-1">
                      *Ước tính MET theo {profile.weight} kg & thời gian thực
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
                    <h3 className="font-bold text-white mb-4">Phân bổ Volume theo nhóm cơ (kg)</h3>
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={report.muscleChartData}>
                          <CartesianGrid stroke="#262B31" strokeDasharray="3 3" />
                          <XAxis dataKey="name" stroke="#9CA3AF" fontSize={11} />
                          <YAxis stroke="#9CA3AF" fontSize={11} />
                          <Tooltip
                            contentStyle={{ backgroundColor: '#14171A', borderColor: '#262B31', borderRadius: '0.75rem', color: '#fff' }}
                          />
                          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {report.muscleChartData.map((_, i) => (
                              <Cell key={i} fill={i === 0 ? '#A3E635' : '#84CC16'} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
                    <h3 className="font-bold text-white mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#A3E635]" /> Đề xuất thông minh cho buổi tới
                    </h3>
                    <div className="space-y-3">
                      {report.recommendations.map((rec, idx) => (
                        <div key={idx} className="bg-[#1C2024] border border-[#262B31] rounded-xl p-3.5 text-sm">
                          <div className="font-semibold text-[#A3E635] text-xs mb-1">{rec.exercise}</div>
                          <p className="text-zinc-300 text-xs leading-relaxed">{rec.message}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    );
  };

  // ============================================================================
  // RENDER: HISTORY & PR TABLE (WITH DELETE BUTTONS)
  // ============================================================================
  const renderHistory = () => (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
        <h1 className="text-2xl font-bold text-white">Lịch sử tập luyện & PR</h1>
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'week', label: '7 ngày' },
            { id: 'month', label: '30 ngày' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setHistoryFilter(f.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                historyFilter === f.id
                  ? 'bg-[#A3E635] text-black'
                  : 'bg-[#1C2024] text-zinc-300 border border-[#262B31]'
              }`}
            >
              {f.label}
            </button>
          ))}
          {workouts.length > 0 && (
            <button
              onClick={() =>
                setConfirmModal({
                  title: 'Xóa toàn bộ lịch sử?',
                  message: `Bạn có chắc chắn muốn xóa tất cả ${workouts.length} buổi tập đã lưu? Hành động này không thể hoàn tác.`,
                  confirmText: 'Xóa tất cả',
                  onConfirm: () => {
                    clearAllWorkouts();
                    setConfirmModal(null);
                  },
                })
              }
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/15 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/30 transition flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Xóa tất cả
            </button>
          )}
        </div>
      </div>

      {/* History List */}
      <div className="space-y-3">
        {filteredHistory.length === 0 ? (
          <div className="bg-[#14171A] border border-dashed border-[#262B31] rounded-2xl p-10 text-center text-zinc-400">
            Chưa có lịch sử tập luyện nào trong khoảng thời gian này.
          </div>
        ) : (
          filteredHistory.map((w) => {
            const r = analyzeWorkout(w, profile.weight, workouts);
            return (
              <div
                key={w.id}
                className="bg-[#14171A] border border-[#262B31] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="text-xs text-[#A3E635] font-medium flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" /> {formatDateVN(w.date)}
                  </div>
                  <h3 className="font-bold text-white text-base mt-0.5">{w.name}</h3>
                  <p className="text-xs text-zinc-400 tabular-nums mt-1">
                    {r.totalSetsCompleted} hiệp • {r.totalReps} reps • Volume: {r.totalVolume.toLocaleString('vi-VN')} kg •
                    Tập/Nghỉ: {formatTime(r.totalWorkSec)}/{formatTime(r.totalRestSec)}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setReportModalWorkout(w)}
                    className="bg-[#1C2024] hover:bg-[#A3E635] hover:text-black text-white border border-[#262B31] text-xs font-semibold px-4 py-2.5 rounded-xl transition"
                  >
                    Xem báo cáo
                  </button>
                  <button
                    onClick={() =>
                      setConfirmModal({
                        title: 'Xóa buổi tập này?',
                        message: `Xóa "${w.name}" (${formatDateVN(w.date)}) khỏi lịch sử tập luyện?`,
                        confirmText: 'Xóa',
                        onConfirm: () => {
                          deleteWorkoutById(w.id);
                          setConfirmModal(null);
                        },
                      })
                    }
                    className="p-2.5 rounded-xl bg-[#1C2024] hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 border border-[#262B31] transition"
                    title="Xóa buổi tập này"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* PR Table */}
      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5 overflow-x-auto">
        <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#A3E635]" /> Bảng Kỷ lục cá nhân (PR)
        </h2>
        {prTable.length === 0 ? (
          <p className="text-xs text-zinc-400">Chưa có kỷ lục nào.</p>
        ) : (
          <table className="w-full text-sm min-w-[500px]">
            <thead>
              <tr className="text-xs text-zinc-400 border-b border-[#262B31]">
                <th className="text-left py-2">Bài tập</th>
                <th className="text-left py-2">Nhóm cơ</th>
                <th className="text-right py-2">Mức tạ max</th>
                <th className="text-right py-2">Reps max</th>
                <th className="text-right py-2">1RM ước tính</th>
              </tr>
            </thead>
            <tbody>
              {prTable.map((pr) => (
                <tr key={pr.exerciseId} className="border-b border-[#262B31]/50 last:border-0">
                  <td className="py-3 text-white font-medium">{pr.name}</td>
                  <td className="py-3 text-zinc-400 text-xs">{pr.primary}</td>
                  <td className="py-3 text-right text-white font-bold tabular-nums">{pr.maxWeight} kg</td>
                  <td className="py-3 text-right text-zinc-300 tabular-nums">{pr.maxReps}</td>
                  <td className="py-3 text-right text-[#A3E635] font-bold tabular-nums">{pr.best1RM} kg</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );

  // ============================================================================
  // RENDER: PROFILE & SETTINGS
  // ============================================================================
  const renderProfile = () => (
    <div className="space-y-6">
      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A3E635] bg-[#A3E635]/10 px-2.5 py-1 rounded-full mb-2">
            <ShieldCheck className="w-3.5 h-3.5" /> PWA Ready • Offline localStorage
          </div>
          <h1 className="text-2xl font-bold text-white">{profile.name}</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Mục tiêu: {profile.goal} • Trình độ: {profile.level}
          </p>
        </div>
        <div className="text-right">
          <div className="text-xs text-zinc-400">Cân nặng hiện tại</div>
          <div className="text-3xl font-bold text-[#A3E635] tabular-nums">{profile.weight} kg</div>
        </div>
      </div>

      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
        <h2 className="text-lg font-bold text-white mb-3">Theo dõi cân nặng cơ thể</h2>
        <div className="flex gap-2 mb-4">
          <input
            type="number"
            step="0.1"
            placeholder="Nhập cân nặng hôm nay (kg)"
            value={newWeightInput}
            onChange={(e) => setNewWeightInput(e.target.value)}
            className="flex-1 bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-xl px-4 py-2.5 text-sm text-white outline-none"
          />
          <button
            onClick={handleAddWeightLog}
            className="bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-5 py-2.5 rounded-xl text-sm"
          >
            Lưu
          </button>
        </div>
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={profile.weightHistory}>
              <CartesianGrid stroke="#262B31" strokeDasharray="3 3" />
              <XAxis dataKey="date" stroke="#9CA3AF" fontSize={11} />
              <YAxis domain={['dataMin - 1', 'dataMax + 1']} stroke="#9CA3AF" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#14171A', borderColor: '#262B31', borderRadius: '0.75rem', color: '#fff' }}
              />
              <Line type="monotone" dataKey="weight" stroke="#A3E635" strokeWidth={2.5} dot={{ r: 4, fill: '#A3E635' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
        <h2 className="text-lg font-bold text-white mb-3">Hồ sơ thiết bị tại nhà (Đã khóa tương thích)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="bg-[#1C2024] border border-[#262B31] rounded-xl p-4">
            <div className="font-bold text-[#A3E635] mb-1">2 Tạ đơn điều chỉnh</div>
            <p className="text-xs text-zinc-300">Tối đa 20 kg mỗi quả. Không có ghế tập.</p>
          </div>
          <div className="bg-[#1C2024] border border-[#262B31] rounded-xl p-4">
            <div className="font-bold text-[#A3E635] mb-1">Thanh nối tạ đòn</div>
            <p className="text-xs text-zinc-300">Tổng tải trọng tối đa khoảng 40 kg.</p>
          </div>
          <div className="bg-[#1C2024] border border-[#262B31] rounded-xl p-4">
            <div className="font-bold text-[#A3E635] mb-1">Hệ thống cáp đơn</div>
            <p className="text-xs text-zinc-300">1 dây & tay cầm. Chỉ kéo từ trên xuống hoặc ngang.</p>
          </div>
        </div>
      </div>

      <div className="bg-[#14171A] border border-[#262B31] rounded-2xl p-5">
        <h2 className="text-lg font-bold text-white mb-3">Sao lưu & Dữ liệu Offline</h2>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold px-4 py-2.5 rounded-xl text-sm"
          >
            <Download className="w-4 h-4" /> Xuất backup JSON
          </button>
          <label className="flex items-center gap-2 bg-[#1C2024] hover:bg-[#262B31] text-white border border-[#262B31] font-medium px-4 py-2.5 rounded-xl text-sm cursor-pointer">
            <Upload className="w-4 h-4" /> Nhập backup JSON
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>
          <button
            onClick={() =>
              setConfirmModal({
                title: 'Khôi phục dữ liệu mẫu?',
                message: 'Hành động này sẽ nạp lại 4 buổi tập mẫu ban đầu, lịch tuần mặc định và hồ sơ 82 kg.',
                confirmText: 'Khôi phục mẫu',
                onConfirm: () => {
                  setProfile(INITIAL_PROFILE);
                  setWorkouts(SEED_WORKOUTS);
                  setWeeklyPlan(DEFAULT_WEEKLY_PLAN);
                  setActiveWorkout(null);
                  setConfirmModal(null);
                  notify('Đã khôi phục dữ liệu mẫu!');
                },
              })
            }
            className="flex items-center gap-2 bg-[#1C2024] hover:bg-rose-500/20 text-rose-400 border border-[#262B31] font-medium px-4 py-2.5 rounded-xl text-sm"
          >
            <RotateCcw className="w-4 h-4" /> Reset dữ liệu mẫu
          </button>
        </div>
      </div>
    </div>
  );

  // ============================================================================
  // MAIN LAYOUT
  // ============================================================================
  return (
    <div className="min-h-screen bg-[#0B0D0F] text-white flex flex-col md:flex-row font-sans selection:bg-[#A3E635] selection:text-black">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-60 bg-[#111316] border-r border-[#262B31] p-4 sticky top-0 h-screen shrink-0">
        <div className="flex items-center gap-2.5 px-2 mb-8">
          <div className="w-9 h-9 rounded-xl bg-[#A3E635] text-black flex items-center justify-center font-black text-lg">
            F
          </div>
          <div>
            <div className="font-black tracking-wider text-white leading-none">FORGE</div>
            <div className="text-[10px] text-[#A3E635] font-semibold tracking-widest mt-0.5">PERSONAL GYM</div>
          </div>
        </div>
        <nav className="space-y-1.5 flex-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                  active
                    ? 'bg-[#A3E635] text-black shadow-lg shadow-lime-400/15'
                    : 'text-zinc-400 hover:text-white hover:bg-[#1C2024]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>
        <div className="bg-[#14171A] border border-[#262B31] rounded-xl p-3 text-xs text-zinc-400">
          <div className="text-white font-semibold mb-0.5">Offline Ready</div>
          Tự động lưu sau mỗi hiệp tập vào thiết bị.
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 pb-24 md:pb-10 max-w-6xl w-full mx-auto">
        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'workout' && renderWorkout()}
        {activeTab === 'exercises' && renderExercises()}
        {activeTab === 'analytics' && renderAnalytics()}
        {activeTab === 'history' && renderHistory()}
        {activeTab === 'profile' && renderProfile()}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#111316]/95 backdrop-blur border-t border-[#262B31] px-2 py-2 flex justify-around z-40">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium ${
                active ? 'text-[#A3E635]' : 'text-zinc-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.short}</span>
            </button>
          );
        })}
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl text-sm font-semibold shadow-2xl border ${
            toast.type === 'error'
              ? 'bg-rose-950 border-rose-500 text-rose-200'
              : 'bg-[#14171A] border-[#A3E635] text-[#A3E635]'
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Weekly Plan Day Editor Modal */}
      {editingPlanDay && (() => {
        const dayObj = DAYS_OF_WEEK.find((d) => d.id === editingPlanDay);
        const current = weeklyPlan[editingPlanDay] || { name: '', muscles: [], isRest: false };
        const toggleMuscle = (m) => {
          setWeeklyPlan((prev) => {
            const existing = prev[editingPlanDay] || { name: '', muscles: [], isRest: false };
            const has = existing.muscles.includes(m);
            const nextMuscles = has
              ? existing.muscles.filter((x) => x !== m)
              : [...existing.muscles, m];
            return {
              ...prev,
              [editingPlanDay]: {
                ...existing,
                isRest: false,
                muscles: nextMuscles,
              },
            };
          });
        };

        return (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#14171A] border border-[#262B31] rounded-2xl max-w-md w-full p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs text-[#A3E635] font-semibold">Lên lịch tập trong tuần</div>
                  <h2 className="text-xl font-bold text-white">{dayObj?.label}</h2>
                </div>
                <button onClick={() => setEditingPlanDay(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <label className="flex items-center gap-2.5 bg-[#1C2024] border border-[#262B31] rounded-xl p-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={!!current.isRest}
                  onChange={(e) =>
                    setWeeklyPlan((prev) => ({
                      ...prev,
                      [editingPlanDay]: {
                        ...current,
                        isRest: e.target.checked,
                        name: e.target.checked ? 'Nghỉ phục hồi' : current.name,
                      },
                    }))
                  }
                  className="accent-[#A3E635] w-4 h-4"
                />
                <span className="text-sm font-medium text-white">Đặt làm ngày nghỉ phục hồi</span>
              </label>

              {!current.isRest && (
                <>
                  <div>
                    <label className="text-xs text-zinc-400 block mb-1">Tên buổi tập (tùy chọn)</label>
                    <input
                      type="text"
                      placeholder="VD: Ngực & Tay sau..."
                      value={current.name || ''}
                      onChange={(e) =>
                        setWeeklyPlan((prev) => ({
                          ...prev,
                          [editingPlanDay]: { ...current, name: e.target.value },
                        }))
                      }
                      className="w-full bg-[#0B0D0F] border border-[#262B31] focus:border-[#A3E635] rounded-xl px-3 py-2 text-sm text-white outline-none"
                    />
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400 mb-2">Chọn các nhóm cơ tập trong ngày:</div>
                    <div className="flex flex-wrap gap-2">
                      {MUSCLE_GROUPS.map((m) => {
                        const active = current.muscles.includes(m);
                        return (
                          <button
                            key={m}
                            onClick={() => toggleMuscle(m)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                              active
                                ? 'bg-[#A3E635] text-black border-[#A3E635]'
                                : 'bg-[#1C2024] text-zinc-300 border-[#262B31] hover:border-zinc-500'
                            }`}
                          >
                            {m}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}

              <div className="flex gap-2 pt-2">
                {!current.isRest && current.muscles.length > 0 && (
                  <button
                    onClick={() => {
                      const dId = editingPlanDay;
                      setEditingPlanDay(null);
                      startWorkoutFromPlanDay(dId);
                    }}
                    className="flex-1 bg-[#1C2024] hover:bg-[#262B31] text-[#A3E635] border border-[#A3E635]/40 font-bold py-2.5 rounded-xl text-sm"
                  >
                    Tập ngay
                  </button>
                )}
                <button
                  onClick={() => {
                    setEditingPlanDay(null);
                    notify(`Đã lưu lịch ${dayObj?.label}!`);
                  }}
                  className="flex-1 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold py-2.5 rounded-xl text-sm"
                >
                  Lưu lịch
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Exercise Detail Modal */}
      {selectedExerciseModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14171A] border border-[#262B31] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-xs font-semibold text-[#A3E635]">{selectedExerciseModal.primary}</span>
                <h2 className="text-xl font-bold text-white">{selectedExerciseModal.name}</h2>
              </div>
              <button onClick={() => setSelectedExerciseModal(null)} className="p-1.5 text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <ExerciseIllustration
              pattern={selectedExerciseModal.pattern}
              customImage={customImages[selectedExerciseModal.id]}
              alt={selectedExerciseModal.name}
              className="w-full h-48"
            />
            <div className="flex flex-wrap gap-2">
              <label className="flex-1 flex items-center justify-center gap-2 bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold text-xs px-3 py-2.5 rounded-xl cursor-pointer transition">
                <ImagePlus className="w-4 h-4" />
                Tải ảnh lên từ máy
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handleUploadExerciseImage(selectedExerciseModal.id, file);
                    e.target.value = '';
                  }}
                />
              </label>
              {customImages[selectedExerciseModal.id] && (
                <button
                  onClick={() => handleResetExerciseImage(selectedExerciseModal.id)}
                  className="flex items-center justify-center gap-1.5 bg-[#1C2024] hover:bg-rose-500/20 text-rose-400 border border-[#262B31] font-semibold text-xs px-3 py-2.5 rounded-xl transition"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Khôi phục ảnh mặc định
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="bg-[#1C2024] border border-[#262B31] px-2.5 py-1 rounded-lg text-zinc-200">
                Thiết bị: {selectedExerciseModal.equipment}
              </span>
              <span className="bg-[#1C2024] border border-[#262B31] px-2.5 py-1 rounded-lg text-zinc-200">
                Độ khó: {selectedExerciseModal.difficulty}
              </span>
            </div>
            <div>
              <h3 className="font-bold text-white text-sm mb-2">Hướng dẫn từng bước</h3>
              <ol className="list-decimal list-inside space-y-1.5 text-xs text-zinc-300 leading-relaxed">
                {selectedExerciseModal.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="bg-[#1C2024] border border-[#262B31] rounded-xl p-3 text-xs">
              <div className="text-[#A3E635] font-semibold mb-1">Kỹ thuật hít thở</div>
              <p className="text-zinc-300">{selectedExerciseModal.breathing}</p>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-3 text-xs">
              <div className="text-rose-400 font-semibold mb-1">Lỗi thường gặp</div>
              <p className="text-zinc-300">{selectedExerciseModal.mistakes}</p>
            </div>
          </div>
        </div>
      )}

      {/* Add Exercise Picker Modal */}
      {showAddExercisePicker && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14171A] border border-[#262B31] rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col p-5">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-lg font-bold text-white">Thêm bài tập vào buổi tập</h2>
                <p className="text-xs text-zinc-400">Hiển thị hình minh họa động tác trực quan bên cạnh tên bài.</p>
              </div>
              <button onClick={() => setShowAddExercisePicker(false)} className="text-zinc-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto space-y-2.5 flex-1 pr-1">
              {EXERCISES.map((ex) => (
                <button
                  key={ex.id}
                  onClick={() => addExerciseToWorkout(ex)}
                  className="w-full text-left bg-[#1C2024] hover:bg-[#262B31] border border-[#262B31] hover:border-[#A3E635]/60 rounded-xl p-2.5 flex items-center gap-3.5 transition group"
                >
                  <ExerciseIllustration
                    pattern={ex.pattern}
                    customImage={customImages[ex.id]}
                    alt={ex.name}
                    className="w-24 h-16 shrink-0 border border-[#262B31]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-white group-hover:text-[#A3E635] truncate transition">
                      {ex.name}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="text-[10px] font-semibold bg-[#A3E635]/15 text-[#A3E635] px-2 py-0.5 rounded-full">
                        {ex.primary}
                      </span>
                      <span className="text-[11px] text-zinc-400 truncate">{ex.equipment}</span>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-[#A3E635]/10 group-hover:bg-[#A3E635] text-[#A3E635] group-hover:text-black flex items-center justify-center shrink-0 transition">
                    <Plus className="w-4 h-4" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Post-Workout Report Modal */}
      {reportModalWorkout && (() => {
        const rep = analyzeWorkout(reportModalWorkout, profile.weight, workouts);
        return (
          <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-[#14171A] border border-[#A3E635]/50 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs text-[#A3E635] font-bold uppercase tracking-wider">Báo cáo phân tích sau tập</div>
                  <h2 className="text-2xl font-bold text-white mt-0.5">{reportModalWorkout.name}</h2>
                  <p className="text-xs text-zinc-400">{formatDateVN(reportModalWorkout.date)}</p>
                </div>
                <button onClick={() => setReportModalWorkout(null)} className="text-zinc-400 hover:text-white">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-[#1C2024] rounded-xl p-3">
                  <div className="text-[11px] text-zinc-400">Volume</div>
                  <div className="text-lg font-bold text-white tabular-nums">{rep.totalVolume.toLocaleString('vi-VN')} kg</div>
                </div>
                <div className="bg-[#1C2024] rounded-xl p-3">
                  <div className="text-[11px] text-zinc-400">Hiệp / Reps</div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {rep.totalSetsCompleted}/{rep.totalReps}
                  </div>
                </div>
                <div className="bg-[#1C2024] rounded-xl p-3">
                  <div className="text-[11px] text-zinc-400">Tập / Nghỉ</div>
                  <div className="text-lg font-bold text-white tabular-nums">
                    {formatTime(rep.totalWorkSec)} / {formatTime(rep.totalRestSec)}
                  </div>
                </div>
                <div className="bg-[#1C2024] border border-[#A3E635]/40 rounded-xl p-3">
                  <div className="text-[11px] text-zinc-400">Calo ước tính</div>
                  <div className="text-lg font-bold text-[#A3E635] tabular-nums">
                    {rep.kcalMin}–{rep.kcalMax}
                  </div>
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-white">Hiệu suất từng bài tập</h3>
                {rep.exerciseBreakdown.map((ex, i) => (
                  <div key={i} className="flex justify-between items-center bg-[#1C2024] rounded-xl p-3 text-xs">
                    <div>
                      <div className="text-white font-semibold">{ex.name}</div>
                      <div className="text-zinc-400">
                        {ex.completedSets} hiệp • {ex.reps} reps • RIR TB: {ex.avgRir ?? 'N/A'}
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <div className="text-[#A3E635] font-bold">{ex.volume} kg</div>
                      <div className="text-zinc-400">Max: {ex.maxWeight} kg</div>
                    </div>
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  setReportModalWorkout(null);
                  setActiveTab('analytics');
                }}
                className="w-full bg-[#A3E635] hover:bg-[#84CC16] text-black font-bold py-3 rounded-xl transition"
              >
                Mở trang Phân tích chuyên sâu
              </button>
            </div>
          </div>
        );
      })()}

      {/* Custom Confirm Modal */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#14171A] border border-[#262B31] rounded-2xl max-w-sm w-full p-6 space-y-4">
            <h3 className="text-lg font-bold text-white">{confirmModal.title}</h3>
            <p className="text-sm text-zinc-400">{confirmModal.message}</p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-[#1C2024] text-zinc-300 text-sm font-medium"
              >
                Hủy
              </button>
              <button
                onClick={confirmModal.onConfirm}
                className="px-4 py-2 rounded-xl bg-[#A3E635] text-black text-sm font-bold"
              >
                {confirmModal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}