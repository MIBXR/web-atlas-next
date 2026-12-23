(() => {
  const names = [
    "Tab Bar", "Segmented Control", "Switch", "Liquid Lens", "Control & Flex",
    "Image View", "View", "Button", "Text", "Scroll View", "Navigation",
    "Collection View", "Alert", "Slider", "Visual Effect", "Progress View",
    "Activity Indicator", "Stepper", "Page Control", "Pointer", "Picker View", "Context Menu", "Siri",
  ];
  const ids = names.map(name => name.toLowerCase().replace(/[^a-z]+/g, "-"));
  const initial = new URLSearchParams(location.search);
  const fromUrl = () => {
    const query = new URLSearchParams(location.search);
    return query.has("demo") ? ids.indexOf(query.get("demo")) : names.indexOf(query.get("component"));
  };
  let current = fromUrl();
  let connection;
  const read = () => ({
    id: ids[current] ?? null,
    title: names[current] ?? "UIKit Gallery",
    href: AtlasEmbedDemo.buildUrl(ids[current], { component: null }),
  });

  window.siriGlow = active => {
    const glow = document.getElementById("siri");
    glow.classList.toggle("active", Boolean(active));
  };

  function setCurrent(index) {
    current = index;
    if (ids[index] === "siri") window.siriGlow(true);
  }

  window.galleryRequested = () => names[current] ?? "";
  window.galleryChanged = index => {
    if (!connection || current === index) return;
    setCurrent(index);
    connection.changed();
  };

  function select(index) {
    setCurrent(index);
    Module._selectGalleryComponent(index);
    window.dispatchEvent(new Event("resize"));
  }

  window.connectGallery = () => {
    if (current === -1 && innerWidth >= 700) current = ids.indexOf("slider");
    setCurrent(current);
    connection = AtlasEmbedDemo.connect({
      read,
      select({ id }) {
        const index = ids.indexOf(id);
        if (index === -1) return false;
        select(index);
        return true;
      },
    });
    window.addEventListener("popstate", () => select(fromUrl()));
  };

  function applyTheme(theme) {
    const appearance = initial.get("appearance");
    window.uiuiAppearance = !AtlasEmbedTheme.hosted && ["light", "dark"].includes(appearance)
      ? appearance : theme;
    document.documentElement.dataset.appearance = window.uiuiAppearance;
    window.dispatchEvent(new Event("resize"));
  }
  applyTheme(AtlasEmbedTheme.theme);
  AtlasEmbedTheme.subscribe(applyTheme);
})();
