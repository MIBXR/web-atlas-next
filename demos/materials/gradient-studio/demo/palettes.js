export const palettes = [
  { name: 'Monochromatic', lists: [
    ["#050817", "#0B1F86", "#1F4BFF", "#8DB0FF", "#EDF2FF"],
    ["#04120C", "#0B4A30", "#12A366", "#7FE0B0", "#EDFFF5"],
    ["#140803", "#6B2205", "#FF6A1A", "#FFB27A", "#FFF1E4"],
  ] },
  { name: 'Analogous', lists: [
    ["#22050A", "#8A1220", "#E8382C", "#FF8F2B", "#FFDDB0"],
    ["#03121A", "#0A3B6E", "#0E86D4", "#2BD4C4", "#D8FFF0"],
    ["#07140A", "#0E5A3A", "#3FA64B", "#C6E03A", "#FBFFD6"],
  ] },
  { name: 'Complementary', lists: [
    ["#07080F", "#1F4BFF", "#FFF0DC", "#FF8F2B", "#E8382C"],
    ["#04100F", "#0FA39A", "#F4F1DE", "#FF7A59", "#D62839"],
    ["#080A06", "#1E8E5A", "#F3F0DA", "#FF9EBB", "#E0457B"],
  ] },
  { name: 'Accent', lists: [
    ["#07080F", "#1B0809", "#8E1C18", "#FF4A30", "#5A1211"],
    ["#080A06", "#10160A", "#47660F", "#C8FF3D", "#2C400C"],
    ["#06080D", "#08101F", "#123A8C", "#3D8BFF", "#0C2350"],
  ] },
];

const labels = ['单色', '邻近色', '互补色', '点缀色'];

export function paletteOptions(works) {
  const standard = palettes.flatMap(({ lists }, i) =>
    lists.map((colors, j) => ({ value: String(i * 3 + j), label: labels[i] + ' · ' + (j + 1), colors })));
  const [ink, blue, cream, orange, red] = standard[6].colors;
  return [
    ...standard,
    { value: 'paper', label: '浅底 · 原图拟合', colors: [cream, blue, ink, red, orange] },
    ...works.map(({ id, name, time, colors }) => ({ value: id, label: time + ' · ' + name, colors })),
  ];
}
