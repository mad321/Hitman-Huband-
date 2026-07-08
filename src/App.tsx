import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Heart,
  Sparkles,
  Target,
  Info,
  Droplet,
  CalendarDays,
  X
} from "lucide-react";

// Format date to local YYYY-MM-DD
const formatDateToString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

// Parse local YYYY-MM-DD to local Date object
const parseStringToDate = (str: string): Date => {
  const [y, m, d] = str.split("-").map(Number);
  return new Date(y, m - 1, d);
};

// Format YYYY-MM-DD to DD/MM/YYYY
const formatDateDMY = (dateStr: string): string => {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-");
  return `${d}/${m}/${y}`;
};

// Format Date object to DD/MM/YYYY
const formatDateObjectDMY = (date: Date): string => {
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
};

// Reusable mini date picker calendar popover
function MiniDatePicker({
  label,
  valueStr,
  onChange,
  idPrefix
}: {
  label: string;
  valueStr: string;
  onChange: (dateStr: string) => void;
  idPrefix: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState<Date>(() => parseStringToDate(valueStr));

  // Sync viewMonth when valueStr changes or when opened
  useEffect(() => {
    setViewMonth(parseStringToDate(valueStr));
  }, [valueStr, isOpen]);

  const handleDayClick = (dStr: string) => {
    onChange(dStr);
    setIsOpen(false);
  };

  const nextMonth = () => {
    const next = new Date(viewMonth);
    next.setMonth(next.getMonth() + 1);
    setViewMonth(next);
  };

  const prevMonth = () => {
    const prev = new Date(viewMonth);
    prev.setMonth(prev.getMonth() - 1);
    setViewMonth(prev);
  };

  // Generate 42 cells
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthDaysCount = new Date(year, month, 0).getDate();

  const days: { date: Date; isCurrentMonth: boolean }[] = [];
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    days.push({
      date: new Date(year, month - 1, prevMonthDaysCount - i),
      isCurrentMonth: false
    });
  }
  for (let d = 1; d <= totalDays; d++) {
    days.push({
      date: new Date(year, month, d),
      isCurrentMonth: true
    });
  }
  const remaining = 42 - days.length;
  for (let d = 1; d <= remaining; d++) {
    days.push({
      date: new Date(year, month + 1, d),
      isCurrentMonth: false
    });
  }

  const formattedDisplayDate = formatDateDMY(valueStr);

  return (
    <div className="relative">
      <label className="text-xs font-bold text-slate-400 block mb-1.5">
        {label}
      </label>
      <button
        id={`${idPrefix}-toggle`}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full bg-slate-950 border border-slate-850 text-white rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-red-500 font-mono flex items-center justify-between hover:bg-slate-900/60 hover:border-slate-700 transition-all cursor-pointer"
      >
        <span className="font-bold text-slate-200">{formattedDisplayDate}</span>
        <CalendarIcon className="w-4 h-4 text-slate-400" />
      </button>

      {isOpen && (
        <>
          {/* Overlay to close popover */}
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          
          {/* Popover Calendar */}
          <div className="absolute top-full mt-2 left-0 right-0 bg-slate-900 border border-slate-800 rounded-2xl p-3 shadow-2xl z-50 animate-in fade-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
              <span className="text-xs font-extrabold text-white">
                {viewMonth.toLocaleDateString("ar-EG", { month: "long", year: "numeric" })}
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={prevMonth}
                  className="p-1 hover:bg-slate-800 rounded text-slate-300"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={nextMonth}
                  className="p-1 hover:bg-slate-800 rounded text-slate-300"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Week Headers */}
            <div className="grid grid-cols-7 text-center text-[10px] font-bold text-slate-500 mb-1">
              <div>ح</div>
              <div>ن</div>
              <div>ث</div>
              <div>ر</div>
              <div>خ</div>
              <div>ج</div>
              <div>س</div>
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 gap-1">
              {days.map(({ date, isCurrentMonth }, idx) => {
                const dStr = formatDateToString(date);
                const isSelected = valueStr === dStr;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleDayClick(dStr)}
                    className={`
                      h-7 text-[10px] font-bold font-mono rounded-lg flex items-center justify-center transition-all cursor-pointer
                      ${isCurrentMonth ? "text-slate-100" : "text-slate-600"}
                      ${isSelected ? "bg-red-500 text-white shadow-lg shadow-red-500/20" : "hover:bg-slate-800"}
                    `}
                  >
                    {date.getDate()}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default function App() {
  // 1. Inputs
  const [startDateStr, setStartDateStr] = useState<string>(() => {
    // Default to 10 days ago
    const d = new Date();
    d.setDate(d.getDate() - 10);
    return formatDateToString(d);
  });

  const [endDateStr, setEndDateStr] = useState<string>(() => {
    // Default to 6 days ago
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return formatDateToString(d);
  });

  const [cycleLength, setCycleLength] = useState<number>(28);

  // Calendar navigation month (defaults to current month)
  const [currentMonth, setCurrentMonth] = useState<Date>(() => {
    const d = new Date();
    d.setDate(1); // First of the current month
    return d;
  });

  // Cell Click Popover state
  const [clickMenuDate, setClickMenuDate] = useState<string | null>(null);

  // Calculate values
  const start = parseStringToDate(startDateStr);
  const end = parseStringToDate(endDateStr);

  // Period duration in days
  const periodDuration = Math.max(1, Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1);

  // Expected next period date
  const nextPeriodStart = new Date(start);
  nextPeriodStart.setDate(start.getDate() + cycleLength);

  // Predicted ovulation day (usually 14 days before the next period starts)
  const ovulationDay = new Date(nextPeriodStart);
  ovulationDay.setDate(nextPeriodStart.getDate() - 14);

  // Ovulation fertile window (5 days before peak, 1 day after)
  const fertileStart = new Date(ovulationDay);
  fertileStart.setDate(ovulationDay.getDate() - 5);

  const fertileEnd = new Date(ovulationDay);
  fertileEnd.setDate(ovulationDay.getDate() + 1);

  // Date strings for easy matching
  const startStr = formatDateToString(start);
  const endStr = formatDateToString(end);
  const ovulationStr = formatDateToString(ovulationDay);
  const fertileStartStr = formatDateToString(fertileStart);
  const fertileEndStr = formatDateToString(fertileEnd);

  // Helper to generate calendar days for the visible month
  const getCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth(); // 0-indexed

    const firstDayIndex = new Date(year, month, 1).getDay(); // Day of week (0 = Sunday, 6 = Saturday)
    const totalDays = new Date(year, month + 1, 0).getDate(); // Days in current month

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    // Previous month's overlapping days
    const prevMonthDaysCount = new Date(year, month, 0).getDate();
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      days.push({
        date: new Date(year, month - 1, prevMonthDaysCount - i),
        isCurrentMonth: false
      });
    }

    // Current month's days
    for (let d = 1; d <= totalDays; d++) {
      days.push({
        date: new Date(year, month, d),
        isCurrentMonth: true
      });
    }

    // Next month's overlapping days to fill the 6-row grid (42 cells)
    const remainingCells = 42 - days.length;
    for (let d = 1; d <= remainingCells; d++) {
      days.push({
        date: new Date(year, month + 1, d),
        isCurrentMonth: false
      });
    }

    return days;
  };

  const handlePrevMonth = () => {
    const prev = new Date(currentMonth);
    prev.setMonth(prev.getMonth() - 1);
    setCurrentMonth(prev);
  };

  const handleNextMonth = () => {
    const next = new Date(currentMonth);
    next.setMonth(next.getMonth() + 1);
    setCurrentMonth(next);
  };

  // Quick preset helpers
  const setPresets = (daysAgoStart: number, duration: number) => {
    const s = new Date();
    s.setDate(s.getDate() - daysAgoStart);
    const e = new Date(s);
    e.setDate(s.getDate() + duration - 1);

    setStartDateStr(formatDateToString(s));
    setEndDateStr(formatDateToString(e));
  };

  return (
    <div dir="rtl" className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col antialiased selection:bg-cyan-500 selection:text-slate-900">
      
      {/* Header Section */}
      <header className="h-20 border-b border-slate-800 bg-slate-900/80 backdrop-blur flex items-center justify-between px-6 shrink-0 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <div className="w-11 h-11 border-2 border-red-500 rounded-full flex items-center justify-center relative shadow-[0_0_15px_rgba(239,68,68,0.2)]">
            <Target className="w-5 h-5 text-red-500 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-wider text-white flex items-center gap-2">
              HITMAN <span className="text-red-500">HUSBAND</span>
              <span className="text-[10px] bg-red-950/60 text-red-400 border border-red-900/40 px-2 py-0.5 rounded font-mono">
                مبسط
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-bold">حاسبة وتحديد إحداثيات التبويض بدقة (يوم/شهر/سنة)</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2 bg-slate-900/60 px-4 py-2 rounded-xl border border-slate-800 text-xs">
          <Heart className="w-4 h-4 text-rose-500 animate-pulse" />
          <span className="text-slate-300">أداة العمليات المشتركة لسلامة وتخطيط عائلتك</span>
        </div>
      </header>

      {/* Main Grid Layout */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Input Control Panel (4-cols / 12) */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-l from-red-500 to-cyan-500" />
            <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
              <CalendarDays className="w-4 h-4 text-red-400" />
              إدخال بيانات الدورة عبر التقويم
            </h3>

            <div className="space-y-5">
              
              {/* Custom Arabic Date Pickers */}
              <MiniDatePicker
                label="تاريخ بداية الدورة (طمث) [يوم/شهر/سنة]:"
                valueStr={startDateStr}
                onChange={setStartDateStr}
                idPrefix="start-date"
              />

              <MiniDatePicker
                label="تاريخ نهاية الدورة [يوم/شهر/سنة]:"
                valueStr={endDateStr}
                onChange={setEndDateStr}
                idPrefix="end-date"
              />

              {new Date(startDateStr) > new Date(endDateStr) && (
                <div className="bg-red-950/30 border border-red-900/40 rounded-xl p-3 text-xs text-red-400 flex items-center gap-2">
                  <span>⚠️ تاريخ النهاية يجب أن يكون بعد تاريخ البداية.</span>
                </div>
              )}

              {/* Cycle Length Slider */}
              <div>
                <label className="text-xs font-bold text-slate-400 block mb-1.5 flex justify-between">
                  <span>متوسط طول الدورة الكاملة:</span>
                  <span className="text-red-400 font-mono font-bold">{cycleLength} يوماً</span>
                </label>
                <input
                  id="cycle-length-slider"
                  type="range"
                  min="21"
                  max="40"
                  value={cycleLength}
                  onChange={(e) => setCycleLength(Number(e.target.value))}
                  className="w-full accent-red-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500 mt-1 font-mono">
                  <span>21 يوماً</span>
                  <span>28 يوماً (المعتاد)</span>
                  <span>40 يوماً</span>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="pt-2 border-t border-slate-800/60">
                <span className="text-[10px] font-bold text-slate-500 uppercase block mb-2">إعدادات سريعة افتراضية</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPresets(10, 5)}
                    className="bg-slate-950 hover:bg-slate-800/60 text-slate-300 border border-slate-800/80 p-2 rounded-lg text-[10px] font-sans transition-all text-center cursor-pointer"
                  >
                    دورة قبل 10 أيام (طمث 5 أيام)
                  </button>
                  <button
                    type="button"
                    onClick={() => setPresets(15, 6)}
                    className="bg-slate-950 hover:bg-slate-800/60 text-slate-300 border border-slate-800/80 p-2 rounded-lg text-[10px] font-sans transition-all text-center cursor-pointer"
                  >
                    دورة قبل 15 يوم (طمث 6 أيام)
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Informational Guide */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
            <h4 className="text-xs font-bold text-slate-400 block mb-3 border-b border-slate-800 pb-2 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-cyan-400" />
              كيفية الحساب والتقدير
            </h4>
            <div className="space-y-2 text-xs text-slate-400 leading-relaxed font-sans">
              <p>
                • <strong className="text-red-400">فترة الطمث</strong>: هي الأيام التي حددتها باللون الأحمر من تقويم الإدخال أو بالضغط المباشر على التقويم.
              </p>
              <p>
                • <strong className="text-cyan-400">يوم التبويض الأقصى</strong>: يقع عادةً قبل 14 يوماً من موعد الدورة القادمة المتوقعة.
              </p>
              <p>
                • <strong className="text-purple-400">نافذة الخصوبة</strong>: تشمل 5 أيام تسبق يوم التبويض ويوم واحد بعده (مجموع 7 أيام).
              </p>
              <p className="pt-2 border-t border-slate-800 text-[11px] text-slate-500">
                💡 <span className="text-slate-300 font-bold">ميزة تكتيكية:</span> يمكنك النقر على أي يوم بالتقويم لتغيير تواريخ الدورة فوراً وبسهولة.
              </p>
            </div>
          </div>
        </section>

        {/* Right Calendar View Panel (8-cols / 12) */}
        <section className="lg:col-span-8 flex flex-col gap-6">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl flex flex-col gap-5 relative">
            
            {/* Calendar Month Header & Navigation */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-cyan-400 rounded-full animate-pulse" />
                <h2 className="text-base font-extrabold text-white">
                  {currentMonth.toLocaleDateString("ar-EG", { month: "long", year: "numeric" })}
                </h2>
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="p-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-300 transition-all hover:text-white cursor-pointer"
                  title="الشهر السابق"
                >
                  <ChevronRight className="w-4 h-4" /> {/* RTL inverted */}
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth(new Date())}
                  className="px-2.5 py-1 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg text-xs font-sans text-slate-300 transition-all hover:text-white cursor-pointer"
                >
                  اليوم
                </button>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="p-1.5 bg-slate-950 border border-slate-800 hover:border-slate-700 rounded-lg text-slate-300 transition-all hover:text-white cursor-pointer"
                  title="الشهر التالي"
                >
                  <ChevronLeft className="w-4 h-4" /> {/* RTL inverted */}
                </button>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="relative">
              {/* Day names */}
              <div className="grid grid-cols-7 text-center text-slate-400 text-xs font-bold mb-3">
                <div>الأحد</div>
                <div>الإثنين</div>
                <div>الثلاثاء</div>
                <div>الأربعاء</div>
                <div>الخميس</div>
                <div>الجمعة</div>
                <div>السبت</div>
              </div>

              {/* Grid Cells */}
              <div className="grid grid-cols-7 gap-1.5">
                {getCalendarDays().map(({ date, isCurrentMonth }, i) => {
                  const dStr = formatDateToString(date);
                  const isToday = formatDateToString(new Date()) === dStr;
                  
                  // Check statuses
                  const isPeriod = dStr >= startStr && dStr <= endStr;
                  const isOvulationPeak = dStr === ovulationStr;
                  const isFertileWindow = dStr >= fertileStartStr && dStr <= fertileEndStr;

                  const hasOpenMenu = clickMenuDate === dStr;

                  return (
                    <div key={i} className="relative">
                      <button
                        type="button"
                        onClick={() => {
                          setClickMenuDate(clickMenuDate === dStr ? null : dStr);
                        }}
                        className={`
                          w-full min-h-[75px] rounded-xl p-1.5 flex flex-col justify-between transition-all border text-right relative group cursor-pointer
                          ${isCurrentMonth ? "text-slate-100" : "text-slate-600 opacity-45"}
                          ${isToday ? "border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.15)]" : "border-slate-800/70"}
                          ${isPeriod 
                            ? "bg-rose-950/40 border-rose-600 text-rose-300 hover:bg-rose-950/60" 
                            : isOvulationPeak 
                            ? "bg-cyan-950/60 border-cyan-400 text-cyan-200 hover:bg-cyan-950/80 shadow-[0_0_12px_rgba(34,211,238,0.2)]" 
                            : isFertileWindow 
                            ? "bg-purple-950/20 border-purple-800 text-purple-300 hover:bg-purple-950/40"
                            : "bg-slate-950 hover:bg-slate-900 hover:border-slate-700"
                          }
                        `}
                      >
                        <div className="flex items-center justify-between w-full">
                          {/* Day Number */}
                          <span className={`text-xs font-bold font-mono ${isToday ? "bg-amber-400 text-slate-950 px-1 rounded" : ""}`}>
                            {date.getDate()}
                          </span>

                          {/* Badges/Icons */}
                          <div className="flex gap-0.5 items-center">
                            {isPeriod && (
                              <Droplet className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                            )}
                            {isOvulationPeak && (
                              <Target className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                            )}
                            {!isOvulationPeak && isFertileWindow && (
                              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                            )}
                          </div>
                        </div>

                        {/* Micro Helper Tag */}
                        <div className="text-[8px] font-sans truncate text-slate-400/80 font-medium">
                          {isPeriod && "طمث"}
                          {isOvulationPeak && "ذروة التبويض"}
                          {!isOvulationPeak && isFertileWindow && "خصوبة عالية"}
                        </div>
                      </button>

                      {/* Interactive Cell Popover */}
                      {hasOpenMenu && (
                        <>
                          <div className="fixed inset-0 z-30" onClick={() => setClickMenuDate(null)} />
                          <div className="absolute bottom-full mb-2 right-1/2 translate-x-1/2 bg-slate-900 border border-slate-700 rounded-xl p-2 shadow-2xl z-40 w-44 flex flex-col gap-1.5 animate-in fade-in slide-in-from-bottom-2 duration-100">
                            <div className="flex items-center justify-between pb-1 border-b border-slate-800 text-[10px] text-slate-400">
                              <span className="font-mono font-bold">{formatDateDMY(dStr)}</span>
                              <button onClick={() => setClickMenuDate(null)} className="p-0.5 hover:bg-slate-800 rounded">
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setStartDateStr(dStr);
                                setClickMenuDate(null);
                              }}
                              className="w-full text-right text-[11px] font-sans hover:bg-rose-950/40 hover:text-rose-300 text-slate-200 px-2 py-1 rounded transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <span className="w-2 h-2 rounded-full bg-rose-600 inline-block" />
                              تعيين كبداية الطمث 🩸
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEndDateStr(dStr);
                                setClickMenuDate(null);
                              }}
                              className="w-full text-right text-[11px] font-sans hover:bg-rose-950/40 hover:text-rose-300 text-slate-200 px-2 py-1 rounded transition-all flex items-center gap-1.5 cursor-pointer"
                            >
                              <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                              تعيين كنهاية الطمث 🩸
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Legends */}
            <div className="flex flex-wrap items-center justify-center gap-4 bg-slate-950/50 p-3 rounded-xl border border-slate-800/80 text-xs text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-rose-950/50 border border-rose-600 inline-block shrink-0" />
                <span>فترة الطمث</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-purple-950/40 border border-purple-800 inline-block shrink-0" />
                <span>نافذة الخصوبة والتبويض</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded bg-cyan-950/60 border border-cyan-400 inline-block shrink-0 animate-pulse" />
                <span>يوم التبويض الأقصى</span>
              </div>
              <div className="flex items-center gap-1.5 border-r border-slate-800 pr-4">
                <span className="w-3.5 h-3.5 rounded border border-amber-400 inline-block shrink-0" />
                <span>اليوم الحالي</span>
              </div>
            </div>

            {/* Tactical Live Coordinates Card */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="md:col-span-2 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider block mb-1">التقرير التكتيكي الفوري</span>
                  <h4 className="text-sm font-extrabold text-white mb-2">إحداثيات وتواريخ الدورة الحالية</h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    بناءً على التوقيت المدخل، فإن متوسط طول الدورة الشهرية هو <strong className="text-white font-mono">{cycleLength} يوماً</strong>. 
                    <br />
                    • تاريخ البداية (الطمث): <strong className="text-rose-400 font-mono">{formatDateDMY(startDateStr)}</strong>
                    <br />
                    • تاريخ النهاية المتوقع: <strong className="text-rose-400 font-mono">{formatDateDMY(endDateStr)}</strong>
                  </p>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800/60 rounded-xl p-4 flex flex-col justify-center">
                <span className="text-[10px] text-slate-400 block mb-1 font-bold">يوم التبويض الأقصى</span>
                <span className="text-xs font-extrabold text-cyan-400 block mb-1 font-mono">{formatDateObjectDMY(ovulationDay)}</span>
                <span className="text-[10px] text-slate-500 font-sans">
                  تبدأ نافذة الخصوبة من <strong className="font-mono text-purple-400">{formatDateObjectDMY(fertileStart)}</strong> وتنتهي في <strong className="font-mono text-purple-400">{formatDateObjectDMY(fertileEnd)}</strong>
                </span>
              </div>
            </div>

          </div>
        </section>
      </main>

      {/* Footer Details Card */}
      <footer className="h-16 bg-slate-900 border-t border-slate-800 text-slate-400 flex items-center justify-between px-6 shrink-0 z-10 text-xs">
        <div>
          <span>صمم خصيصاً للزوجين لتبسيط رصد وتخطيط الدورة الشهرية بأمان وسهولة.</span>
        </div>
        <div className="text-slate-500">
          <span>Hitman Husband • النسخة المبسطة</span>
        </div>
      </footer>
    </div>
  );
}
