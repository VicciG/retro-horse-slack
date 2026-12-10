const RETRO_STYLES = [
  {
    value: "liked-learned-lacked-longed",
    label: "Liked, Learned, Lacked, Longed for",
    categories: [
      { value: "liked", label: "Liked" },
      { value: "learned", label: "Learned" },
      { value: "lacked", label: "Lacked" },
      { value: "longed", label: "Longed for" },
      { value: "shout-outs", label: "Shout outs" },
    ],
  },
  {
    value: "start-stop-continue",
    label: "Start, Stop, Continue",
    categories: [
      { value: "start", label: "Start" },
      { value: "stop", label: "Stop" },
      { value: "continue", label: "Continue" },
      { value: "shout-outs", label: "Shout outs" },
    ],
  },
  {
    value: "starfish",
    label: "Starfish",
    categories: [
      { value: "more-of", label: "More Of" },
      { value: "keep-doing", label: "Keep Doing" },
      { value: "start-doing", label: "Start Doing" },
      { value: "stop-doing", label: "Stop Doing" },
      { value: "less-of", label: "Less Of" },
    ],
  },
];

const RETRO_THEMES = [
  { value: "christmas", label: "Christmas" },
  { value: "autotrader", label: "AutoTrader" },
];

const getStyle = (value) =>
  RETRO_STYLES.find((style) => style.value === value || style.label === value);

const getTheme = (value) => RETRO_THEMES.find((theme) => theme.value === value);

const getCategories = (styleValue) => {
  const style = getStyle(styleValue);
  return style ? style.categories : [];
};

const toOptions = (items) =>
  items.map((item) => ({
    text: {
      type: "plain_text",
      text: item.label,
    },
    value: item.value,
  }));

export {
  getCategories,
  getStyle,
  getTheme,
  RETRO_STYLES,
  RETRO_THEMES,
  toOptions,
};
