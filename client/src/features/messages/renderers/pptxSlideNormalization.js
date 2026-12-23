const noop = () => undefined;
const fallbackTheme = { getColor: () => undefined };

function createFallbackSlideMaster() {
  return {
    background: { type: 'none' },
    nodes: [],
    textStyles: { titleStyle: {}, bodyStyle: {}, otherStyle: {} },
    defaultTextStyle: {},
    tableStyles: {},
    theme: fallbackTheme,
    getColorThemeName: name => name,
    getNodeByType: noop,
    getNodeByIdx: noop,
  };
}

function createFallbackSlideLayout(slideMaster) {
  return {
    background: { type: 'none' },
    nodes: [],
    slideMaster,
    getColorThemeName: name => name,
    getNodeByType: noop,
    getNodeByIdx: noop,
    getNodeInheritAttrsByType: noop,
    getNodeInheritAttrsByIdx: noop,
  };
}

export function normalizePptxSlides(pptx) {
  const slides = pptx?.slides;
  if (!Array.isArray(slides)) return;

  for (const slide of slides) {
    if (!slide || typeof slide !== 'object') continue;
    if (!slide.background) {
      slide.background = { type: 'none' };
    }

    const existingMaster = slide.slideMaster || slide.slideLayout?.slideMaster;
    if (!existingMaster) {
      slide.slideMaster = createFallbackSlideMaster();
    } else {
      if (!existingMaster.background) {
        existingMaster.background = { type: 'none' };
      }
      if (!slide.slideMaster) {
        slide.slideMaster = existingMaster;
      }
    }

    if (!slide.slideLayout) {
      slide.slideLayout = createFallbackSlideLayout(slide.slideMaster);
    } else {
      if (!slide.slideLayout.background) {
        slide.slideLayout.background = { type: 'none' };
      }
      if (!slide.slideLayout.slideMaster) {
        slide.slideLayout.slideMaster = slide.slideMaster;
      }
    }
  }
}
