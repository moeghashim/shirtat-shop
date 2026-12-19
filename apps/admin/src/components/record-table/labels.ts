import { createContext, useContext } from "react";

import type { Aggregate, FilterOperator } from "./types";

export type RecordTableLabels = {
  activeFilters: string;
  applyFilter: string;
  calculate: string;
  calculateFor: (header: string) => string;
  clearSort: string;
  columns: string;
  enterNumber: string;
  filter: string;
  hide: string;
  hiddenColumns: (count: number) => string;
  instructions: string;
  moveColumn: (header: string) => string;
  moveLeft: string;
  moveRight: string;
  operatorFor: (header: string) => string;
  removeFilter: (header: string) => string;
  reset: string;
  selectAll: string;
  show: string;
  sortAscending: string;
  sortDescending: string;
  value: string;
  valueExample: string;
  valueFor: (header: string, op: string) => string;
  aggLabel: Record<Aggregate, string>;
  aggShort: Record<Aggregate, string>;
  opLabel: Record<FilterOperator, string>;
};

export const RECORD_TABLE_LABELS_EN: RecordTableLabels = {
  activeFilters: "Active filters",
  applyFilter: "Apply filter",
  calculate: "Calculate",
  calculateFor: (header) => `calculate for ${header}`,
  clearSort: "Clear sort",
  columns: "Columns",
  enterNumber: "Enter a number, for example 100",
  filter: "Filter",
  hide: "Hide",
  hiddenColumns: (count) => `Hidden columns (${count})`,
  instructions:
    "Press space or Enter to pick up the column. Use the arrow keys to move it, space to drop it and Escape to cancel.",
  moveColumn: (header) => `Move column ${header}`,
  moveLeft: "Move left",
  moveRight: "Move right",
  operatorFor: (header) => `Operator for ${header}`,
  removeFilter: (header) => `Remove filter ${header}`,
  reset: "Reset",
  selectAll: "Select all",
  show: "Show",
  sortAscending: "Sort ascending",
  sortDescending: "Sort descending",
  value: "Value",
  valueExample: "For example 100",
  valueFor: (header, op) => `Value for ${header} ${op}`,
  aggLabel: {
    avg: "Average",
    count: "Count",
    empty: "Count empty",
    filled: "Count filled",
    max: "Max",
    min: "Min",
    none: "None",
    percentFilled: "Percent filled",
    sum: "Sum",
  },
  aggShort: {
    avg: "Average",
    count: "Count",
    empty: "Empty",
    filled: "Filled",
    max: "Max",
    min: "Min",
    none: "None",
    percentFilled: "Filled",
    sum: "Sum",
  },
  opLabel: {
    contains: "contains",
    empty: "is empty",
    eq: "equals",
    gt: "greater than",
    is: "is",
    isFalse: "is false",
    isNot: "is not",
    isTrue: "is true",
    lt: "less than",
    notContains: "does not contain",
    notEmpty: "is not empty",
  },
};

export const RECORD_TABLE_LABELS_AR: RecordTableLabels = {
  activeFilters: "عوامل التصفية النشطة",
  applyFilter: "تطبيق التصفية",
  calculate: "احسب",
  calculateFor: (header) => `احسب ${header}`,
  clearSort: "إلغاء الترتيب",
  columns: "الأعمدة",
  enterNumber: "أدخل رقمًا، مثلاً 100",
  filter: "تصفية",
  hide: "إخفاء",
  hiddenColumns: (count) => `أعمدة مخفية (${count})`,
  instructions: "اضغط مسافة أو Enter لالتقاط العمود. استخدم الأسهم لنقله، ومسافة لإفلاته، وEscape للإلغاء.",
  moveColumn: (header) => `نقل العمود ${header}`,
  moveLeft: "نقل لليسار",
  moveRight: "نقل لليمين",
  operatorFor: (header) => `عامل التصفية لـ ${header}`,
  removeFilter: (header) => `إزالة تصفية ${header}`,
  reset: "إعادة ضبط",
  selectAll: "تحديد الكل",
  show: "إظهار",
  sortAscending: "ترتيب تصاعدي",
  sortDescending: "ترتيب تنازلي",
  value: "القيمة",
  valueExample: "مثلاً 100",
  valueFor: (header, op) => `قيمة ${header} ${op}`,
  aggLabel: {
    avg: "المتوسط",
    count: "العدد",
    empty: "عدد الفارغ",
    filled: "عدد المعبأ",
    max: "الأعلى",
    min: "الأدنى",
    none: "بدون",
    percentFilled: "نسبة المعبأ",
    sum: "المجموع",
  },
  aggShort: {
    avg: "المتوسط",
    count: "العدد",
    empty: "فارغ",
    filled: "معبأ",
    max: "الأعلى",
    min: "الأدنى",
    none: "بدون",
    percentFilled: "معبأ",
    sum: "المجموع",
  },
  opLabel: {
    contains: "يحتوي",
    empty: "فارغ",
    eq: "يساوي",
    gt: "أكبر من",
    is: "هو",
    isFalse: "خطأ",
    isNot: "ليس",
    isTrue: "صحيح",
    lt: "أصغر من",
    notContains: "لا يحتوي",
    notEmpty: "غير فارغ",
  },
};

export const RecordTableLabelsContext = createContext<RecordTableLabels>(RECORD_TABLE_LABELS_EN);

export function useRecordTableLabels(): RecordTableLabels {
  return useContext(RecordTableLabelsContext);
}

export function recordTableLabels(locale: "ar" | "en"): RecordTableLabels {
  return locale === "ar" ? RECORD_TABLE_LABELS_AR : RECORD_TABLE_LABELS_EN;
}
