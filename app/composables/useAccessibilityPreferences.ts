export type AccessibilityTextSize = "default" | "large" | "largest";

export interface AccessibilityPreferences {
  textSize: AccessibilityTextSize;
  highContrast: boolean;
  underlineLinks: boolean;
  textSpacing: boolean;
  reduceMotion: boolean;
}

export type AccessibilityToggle = Exclude<keyof AccessibilityPreferences, "textSize">;

const storageKey = "termospec-accessibility-preferences";

export const accessibilityPreferencesEvent = "termospec:accessibility-change";

const defaultPreferences = (): AccessibilityPreferences => ({
  textSize: "default",
  highContrast: false,
  underlineLinks: false,
  textSpacing: false,
  reduceMotion: false,
});

// Each setting is one attribute on <html>; `main.css` holds the matching rules.
export const accessibilityRootAttributes = (preferences: AccessibilityPreferences) => ({
  accessibilityTextSize: preferences.textSize === "default" ? "" : preferences.textSize,
  accessibilityContrast: preferences.highContrast ? "high" : "",
  accessibilityLinks: preferences.underlineLinks ? "underlined" : "",
  accessibilitySpacing: preferences.textSpacing ? "wide" : "",
  accessibilityMotion: preferences.reduceMotion ? "reduced" : "",
});

// Runs in <head> before the first paint, so a saved setting does not flash the standard
// view on every page load. Must set the same attributes as
// `accessibilityRootAttributes` (checked in tests/accessibility.test.ts).
export const accessibilityBootScript = `(function(){try{
var s=localStorage.getItem("${storageKey}"),d=document.documentElement.dataset,
p=s?JSON.parse(s):{highContrast:matchMedia("(prefers-contrast: more)").matches};
if(p.textSize==="large"||p.textSize==="largest")d.accessibilityTextSize=p.textSize;
if(p.highContrast===true)d.accessibilityContrast="high";
if(p.underlineLinks===true)d.accessibilityLinks="underlined";
if(p.textSpacing===true)d.accessibilitySpacing="wide";
if(p.reduceMotion===true)d.accessibilityMotion="reduced";
}catch(e){}})()`;

// Settings saved before an option existed lack its key, so every key is read on its own.
const parsePreferences = (saved: string): AccessibilityPreferences => {
  const values = (JSON.parse(saved) ?? {}) as Partial<Record<keyof AccessibilityPreferences, unknown>>;

  return {
    textSize: values.textSize === "large" || values.textSize === "largest" ? values.textSize : "default",
    highContrast: values.highContrast === true,
    underlineLinks: values.underlineLinks === true,
    textSpacing: values.textSpacing === true,
    reduceMotion: values.reduceMotion === true,
  };
};

export const useAccessibilityPreferences = () => {
  const preferences = useState<AccessibilityPreferences>(
    "accessibility-preferences",
    defaultPreferences,
  );
  const isInitialized = useState("accessibility-preferences-initialized", () => false);

  const applyPreferences = () => {
    const root = document.documentElement;

    for (const [name, value] of Object.entries(accessibilityRootAttributes(preferences.value))) {
      if (value) {
        root.dataset[name] = value;
      } else {
        delete root.dataset[name];
      }
    }

    window.dispatchEvent(new CustomEvent(accessibilityPreferencesEvent));
  };

  const updatePreferences = (updates: Partial<AccessibilityPreferences>) => {
    preferences.value = { ...preferences.value, ...updates };

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(preferences.value));
    } catch {
      // Storage can be blocked; the setting then lasts until the page is closed.
    }

    applyPreferences();
  };

  const setTextSize = (textSize: AccessibilityTextSize) => updatePreferences({ textSize });

  const togglePreference = (name: AccessibilityToggle) => {
    updatePreferences({ [name]: !preferences.value[name] });
  };

  const resetPreferences = () => updatePreferences(defaultPreferences());

  onMounted(() => {
    if (!isInitialized.value) {
      try {
        const saved = window.localStorage.getItem(storageKey);

        preferences.value = saved
          ? parsePreferences(saved)
          : {
              ...defaultPreferences(),
              highContrast: window.matchMedia("(prefers-contrast: more)").matches,
            };
      } catch {
        preferences.value = defaultPreferences();
      }

      isInitialized.value = true;
    }

    applyPreferences();
  });

  const hasCustomPreferences = computed(() => {
    return Object.values(accessibilityRootAttributes(preferences.value)).some(Boolean);
  });

  return {
    preferences,
    hasCustomPreferences,
    setTextSize,
    togglePreference,
    resetPreferences,
  };
};
