/*
 * НАРТ — каталог помещений и резидентов.
 * Данные ниже демонстрационные. Замените их перед публикацией реального каталога.
 * resident в occupied ссылается на id из residents. building — номер на плане.
 */
window.NART = {
  demo: true,

  free: [
    { type: "Склад", building: "25", unit: "С-101", area: 640, floor: "1", note: "ворота на уровне земли" },
    { type: "Склад", building: "6", unit: "С-104", area: 1200, floor: "1", note: "отапливаемый" },
    { type: "Склад", building: "28", unit: "С-108", area: 320, floor: "1", note: "подъезд для грузовика" },
    { type: "Офис", building: "24", unit: "О-203", area: 38, floor: "2", note: "окна во двор" },
    { type: "Офис", building: "21", unit: "О-312", area: 96, floor: "3", note: "кабинетная планировка" },
    { type: "Офис", building: "25", unit: "О-207", area: 74, floor: "2", note: "три кабинета" },
    { type: "Производство", building: "29", unit: "П-103", area: 450, floor: "1", note: "высокие потолки" },
    { type: "Производство", building: "31", unit: "П-106", area: 210, floor: "1", note: "отдельный вход" },
    { type: "Производство", building: "35", unit: "П-115", area: 360, floor: "1", note: "грузовые ворота" },
    { type: "Свободная", building: "30", unit: "У-102", area: 300, floor: "1", note: "открытая планировка" },
    { type: "Свободная", building: "24", unit: "У-105", area: 110, floor: "1", note: "вход со двора" },
    { type: "Свободная", building: "32", unit: "У-204", area: 180, floor: "2", note: "угловое помещение" }
  ],

  occupied: [
    { type: "Склад", building: "25", unit: "С-102", area: 520, floor: "1", resident: "red-bull" },
    { type: "Склад", building: "6", unit: "С-105", area: 480, floor: "1", resident: "ladoga" },
    { type: "Склад", building: "28", unit: "С-109", area: 710, floor: "1", resident: "ladoga" },
    { type: "Офис", building: "25", unit: "О-205", area: 118, floor: "2", resident: "apple" },
    { type: "Офис", building: "24", unit: "О-208", area: 64, floor: "2", resident: "kontur" },
    { type: "Производство", building: "29", unit: "П-104", area: 280, floor: "1", resident: "sever" },
    { type: "Производство", building: "35", unit: "П-116", area: 240, floor: "1", resident: "forma" },
    { type: "Свободная", building: "30", unit: "У-101", area: 144, floor: "1", resident: "liniya" },
    { type: "Свободная", building: "32", unit: "У-201", area: 126, floor: "2", resident: "kadr" }
  ],

  residents: [
    { id: "red-bull", name: "Red Bull Racing", logo: "red-bull-racing.svg", logoSize: 68 },
    { id: "apple", name: "Apple", logo: "apple.svg", logoSize: 42, lightLogoPanel: true },
    { id: "ladoga", name: "Ладога Карго", mark: "ЛК" },
    { id: "kontur", name: "Контур Бюро", mark: "КБ" },
    { id: "sever", name: "Северный Пакет", mark: "СП" },
    { id: "forma", name: "Форма Цех", mark: "ФЦ" },
    { id: "liniya", name: "Линия Объект", mark: "ЛО" },
    { id: "kadr", name: "Кадр Студио", mark: "КС" }
  ]
};
