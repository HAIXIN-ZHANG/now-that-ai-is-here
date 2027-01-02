import { defineTokens, defineSemanticTokens, defineTextStyles } from '@pandacss/dev';

// Historical UI03 provenance: figma-reference.json. Current font/role overrides: site/DEVELOPMENT.md.
// The three sections' values come from Figma page 1276:2.

/** One value by day and one by night. */
const dayNight = (base: string, night: string) => ({ value: { base, _osDark: { _system: night }, _dark: night } });
/** One value for a finger and one for a mouse or a trackpad, on a screen of any width. */
const byPointer = (base: string, mouse: string) => ({ value: { base, _mouse: mouse } });
export const tokens = defineTokens({
  "colors": {
    "palette": {
      "white": {
        "value": "#ffffff"
      },
      "paper": {
        "value": "#ffffff"
      },
      "panel": {
        "value": "#f7f9fc"
      },
      "ink": {
        "value": "#202530"
      },
      "muted": {
        "value": "#536175"
      },
      "line": {
        "value": "#e7e9ee"
      },
      "control": {
        "value": "#5b687c"
      },
      "green": {
        "value": "#176653"
      },
      "greenHover": {
        "value": "#10513f"
      },
      "greenSoft": {
        "value": "#e5f0e9"
      },
      "amber": {
        "value": "#80551d"
      },
      "amberSoft": {
        "value": "#f8eedc"
      },
      "dark": {
        "value": "#17191f"
      },
      "darkPanel": {
        "value": "#1c222d"
      },
      "darkInset": {
        "value": "#222834"
      },
      "darkInk": {
        "value": "#e8ecf4"
      },
      "darkMuted": {
        "value": "#a9b3c4"
      },
      "darkLine": {
        "value": "#39424f"
      },
      "darkGreen": {
        "value": "#9be0c4"
      },
      "darkGreenSoft": {
        "value": "#243f35"
      },
      "glassDay": {
        "value": "#ffffffee"
      },
      "glassNight": {
        "value": "#1c222dee"
      },
      "shadowDay": {
        "value": "#20253014"
      },
      "shadowNight": {
        "value": "#00000066"
      },
      "darkHover": {
        "value": "#b8eed7"
      },
      "darkControl": {
        "value": "#b4bdcc"
      },
      "selected": {
        "value": "#e8edf5"
      },
      "darkSelected": {
        "value": "#2b3443"
      }
    },
    "families": {
      "blue": {
        "fg": {
          "value": "#245bd2"
        },
        "fgDark": {
          "value": "#8aaeff"
        },
        "hover": {
          "value": "#1c49a5"
        },
        "hoverDark": {
          "value": "#bdd0ff"
        },
        "surface": {
          "value": "#d6e6ff"
        },
        "surfaceDark": {
          "value": "#304665"
        },
        "surfaceHover": {
          "value": "#bed4f5"
        },
        "surfaceHoverDark": {
          "value": "#405d80"
        }
      },
      "green": {
        "fg": {
          "value": "#24794f"
        },
        "fgDark": {
          "value": "#75d4a2"
        },
        "hover": {
          "value": "#185c3b"
        },
        "hoverDark": {
          "value": "#b1e9ca"
        },
        "surface": {
          "value": "#daf0e0"
        },
        "surfaceDark": {
          "value": "#2d5040"
        },
        "surfaceHover": {
          "value": "#bee4ca"
        },
        "surfaceHoverDark": {
          "value": "#3c6651"
        }
      },
      "purple": {
        "fg": {
          "value": "#6841b2"
        },
        "fgDark": {
          "value": "#c2a5ff"
        },
        "hover": {
          "value": "#51318e"
        },
        "hoverDark": {
          "value": "#d9ccff"
        },
        "surface": {
          "value": "#e9e1fa"
        },
        "surfaceDark": {
          "value": "#473b5f"
        },
        "surfaceHover": {
          "value": "#d9c9ef"
        },
        "surfaceHoverDark": {
          "value": "#5a4b76"
        }
      },
      "orange": {
        "fg": {
          "value": "#a74c20"
        },
        "fgDark": {
          "value": "#ffb387"
        },
        "hover": {
          "value": "#803916"
        },
        "hoverDark": {
          "value": "#ffd1b4"
        },
        "surface": {
          "value": "#fbe7d9"
        },
        "surfaceDark": {
          "value": "#604536"
        },
        "surfaceHover": {
          "value": "#f3d2bb"
        },
        "surfaceHoverDark": {
          "value": "#775745"
        }
      },
      "rose": {
        "fg": {
          "value": "#a6345c"
        },
        "fgDark": {
          "value": "#ffa3c4"
        },
        "hover": {
          "value": "#812544"
        },
        "hoverDark": {
          "value": "#ffd1e1"
        },
        "surface": {
          "value": "#fae1ea"
        },
        "surfaceDark": {
          "value": "#5e3d4a"
        },
        "surfaceHover": {
          "value": "#f2cada"
        },
        "surfaceHoverDark": {
          "value": "#774d5d"
        }
      },
      "graphite": {
        "fg": {
          "value": "#505c70"
        },
        "fgDark": {
          "value": "#bcc8db"
        },
        "hover": {
          "value": "#384354"
        },
        "hoverDark": {
          "value": "#dfe6f2"
        },
        "surface": {
          "value": "#e7ebf0"
        },
        "surfaceDark": {
          "value": "#3c4755"
        },
        "surfaceHover": {
          "value": "#d2dbe5"
        },
        "surfaceHoverDark": {
          "value": "#506072"
        }
      }
    }
  },
  "spacing": {
    "0": {
      "value": "0px"
    },
    "1": {
      "value": "4px"
    },
    "2": {
      "value": "8px"
    },
    "3": {
      "value": "12px"
    },
    "4": {
      "value": "16px"
    },
    "5": {
      "value": "20px"
    },
    "6": {
      "value": "24px"
    },
    "8": {
      "value": "32px"
    },
    "10": {
      "value": "40px"
    },
    "12": {
      "value": "48px"
    },
    "16": {
      "value": "64px"
    },
    "20": {
      "value": "80px"
    },
    "metric": {
      "14": {
        "value": "14px"
      },
      "10": {
        "value": "10px"
      },
      "20": {
        "value": "20px"
      },
      "4": {
        "value": "4px"
      }
    }
  },
  "radii": {
    "sm": {
      "value": "6px"
    },
    "md": {
      "value": "10px"
    },
    "lg": {
      "value": "12px"
    },
    "full": {
      "value": "999px"
    }
  },
  "sizes": {
    "44": {
      "value": "44px"
    },
    "704": {
      "value": "704px"
    },
    "224": {
      "value": "224px"
    },
    "248": {
      "value": "248px"
    },
    "64": {
      "value": "64px"
    },
    "72": {
      "value": "72px"
    },
    "88": {
      "value": "88px"
    }
  },
  "borderWidths": {
    "1": {
      "value": "1px"
    },
    "2": {
      "value": "2px"
    }
  },
  "fonts": {
    "ui": {
      "value": "system-ui, sans-serif"
    },
    "body": {
      "value": "system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Hiragino Sans GB\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", \"Noto Sans SC\", sans-serif"
    },
    "chinese": {
      "value": "{fonts.body}"
    },
    "readingChinese": {
      "value": "\"Songti SC\", \"Noto Serif SC\", \"Noto Serif CJK SC\", \"Source Han Serif SC\", serif"
    },
    "readingEnglish": {
      "value": "Spectral, \"Iowan Old Style\", Georgia, serif"
    },
    "mono": {
      "value": "\"JetBrains Mono\", ui-monospace, SFMono-Regular, Consolas, monospace"
    }
  }
});

export const semanticTokens = defineSemanticTokens({
  "colors": {
    "bg": {
      "canvas": {
        "value": {
          "base": "{colors.palette.paper}",
          "_osDark": {
            "_system": "{colors.palette.dark}"
          },
          "_dark": "{colors.palette.dark}"
        }
      },
      "surface": {
        "value": {
          "base": "{colors.palette.white}",
          "_osDark": {
            "_system": "{colors.palette.darkPanel}"
          },
          "_dark": "{colors.palette.darkPanel}"
        }
      },
      "subtle": {
        "value": {
          "base": "{colors.palette.panel}",
          "_osDark": {
            "_system": "{colors.palette.darkInset}"
          },
          "_dark": "{colors.palette.darkInset}"
        }
      },
      // A quiet box on a white panel, and the ground of the site's footer.
      "inset": dayNight('#f3f6fb', '#222834'),
      "footer": dayNight('#e6ecf4', '#161a22'),
      // The place of a picture that has not arrived yet.
      "waiting": dayNight('#d9dfe8', '#2b3443'),
      "chrome": {
        "value": {
          "base": "{colors.palette.glassDay}",
          "_osDark": {
            "_system": "{colors.palette.glassNight}"
          },
          "_dark": "{colors.palette.glassNight}"
        }
      },
      "selected": {
        "value": {
          "base": "{colors.palette.selected}",
          "_osDark": {
            "_system": "{colors.palette.darkSelected}"
          },
          "_dark": "{colors.palette.darkSelected}"
        }
      },
      "disabled": {
        "value": {
          "base": "{colors.bg.subtle}",
          "_osDark": {
            "_system": "{colors.bg.subtle}"
          },
          "_dark": "{colors.bg.subtle}"
        }
      }
    },
    "fg": {
      // The words of the place a reader is at. A ground on which the accent is too weak makes them ink: see onSubtle and reader-palettes.ts.
      "current": { "value": "{colors.fg.link}" },
      "default": {
        "value": {
          "base": "{colors.palette.ink}",
          "_osDark": {
            "_system": "{colors.palette.darkInk}"
          },
          "_dark": "{colors.palette.darkInk}"
        }
      },
      "muted": {
        "value": {
          "base": "{colors.palette.muted}",
          "_osDark": {
            "_system": "{colors.palette.darkMuted}"
          },
          "_dark": "{colors.palette.darkMuted}"
        }
      },
      "onAccent": {
        "value": {
          "base": "{colors.palette.ink}",
          "_osDark": {
            "_system": "{colors.palette.darkInk}"
          },
          "_dark": "{colors.palette.darkInk}"
        }
      },
      "link": {
        "value": {
          "base": "{colors.accent.default}",
          "_osDark": {
            "_system": "{colors.accent.default}"
          },
          "_dark": "{colors.accent.default}"
        }
      },
      "proseLink": {
        "value": {
          "base": "#455D80",
          "_osDark": { "_system": "#B0C7E3" },
          "_dark": "#B0C7E3"
        }
      },
      "disabled": {
        "value": {
          "base": "{colors.fg.muted}",
          "_osDark": {
            "_system": "{colors.fg.muted}"
          },
          "_dark": "{colors.fg.muted}"
        }
      }
    },
    "border": {
      "default": {
        "value": {
          "base": "{colors.palette.line}",
          "_osDark": {
            "_system": "{colors.palette.darkLine}"
          },
          "_dark": "{colors.palette.darkLine}"
        }
      },
      "control": {
        "value": {
          "base": "{colors.palette.control}",
          "_osDark": {
            "_system": "{colors.palette.darkControl}"
          },
          "_dark": "{colors.palette.darkControl}"
        }
      },
      // The edge of a field, 3:1 against every ground it stands on.
      "field": dayNight('#75839d', '#6d7b94'),
      "focus": {
        "value": {
          "base": "{colors.palette.ink}",
          "_osDark": {
            "_system": "{colors.palette.darkInk}"
          },
          "_dark": "{colors.palette.darkInk}"
        }
      }
    },
    // Light on the glass card and capsule buttons: the bright top edge and the shade below.
    "glass": {
      "edge": {
        "value": {
          "base": "#ffffffe6",
          "_osDark": {
            "_system": "#ffffff24"
          },
          "_dark": "#ffffff24"
        }
      },
      "shade": {
        "value": {
          "base": "#20253024",
          "_osDark": {
            "_system": "#00000080"
          },
          "_dark": "#00000080"
        }
      }
    },
    // The landing page's white panels: the lit top edge, the thin rim, the soft shadow, and the shade under a standing book.
    "panel": {
      "edge": dayNight('#ffffffe6', '#ffffff12'),
      "rim": dayNight('#1e325a0d', '#ffffff0d'),
      "near": dayNight('#1e325a08', '#00000033'),
      "shade": dayNight('#1e325a38', '#00000099'),
      "bookShade": dayNight('#14203c6b', '#000000b3'),
      // The shelf's ledge from its lit edge down, the groove that choices slide in, and the shade of what stands above it.
      "ledge": dayNight('#edf1f7', '#3a4556'),
      "ledgeFront": dayNight('#cdd6e3', '#252d3a'),
      "groove": dayNight('#dee6f1', '#0f131a'),
      "raised": dayNight('#ffffff', '#2b3443'),
      "lift": dayNight('#18306447', '#00000080')
    },
    // The Chinese home page. Names and values come from the Figma collection “Site / Home”. Its other words use fg, which follows the reader's paper and accent. A banner keeps its own two colours.
    "home": {
      "text": {
        "tabRest": dayNight('#56647d', '#93a0b6'), "onColour": dayNight('#ffffff', '#ffffff')
      },
      "line": { "day": dayNight('#d5ddea', '#39424f') },
      "read": { "ground": dayNight('#f4efe2', '#1e1b16'), "muted": dayNight('#5f5a4c', '#b0a690') },
      "make": {
        "ground": dayNight('#14213f', '#1b2745'), "muted": dayNight('#b9c7e6', '#b9c7e6'), "count": dayNight('#9dbcf7', '#9dbcf7'),
        "link": dayNight('#b9cdfb', '#b9cdfb'), "line": dayNight('#ffffff2b', '#ffffff2b')
      },
      "write": { "ledge": dayNight('#c9d4e4', '#2f3a4c') },
      "marble": { "lit": dayNight('#b4ceff', '#b4ceff'), "body": dayNight('#3f78ea', '#3f78ea'), "shade": dayNight('#1a49b4', '#1a49b4') },
      "banner": {
        "life": { "ground": dayNight('#cc3a20', '#b5331c'), "ink": dayNight('#ffffff', '#ffffff') },
        "work": { "ground": dayNight('#1f4d3f', '#1f4d3f'), "ink": dayNight('#f6f0de', '#f6f0de') },
        "guide": { "ground": dayNight('#e0a83c', '#c08c2b'), "ink": dayNight('#33240a', '#33240a') },
        "first": { "ground": dayNight('#bcd2ff', '#22386e'), "ink": dayNight('#12285c', '#dbe6ff') },
        "aiCode": { "ground": dayNight('#ffd98a', '#4c3b12'), "ink": dayNight('#43300a', '#ffe9b5') },
        "backEnd": { "ground": dayNight('#bfe3cf', '#1c4433'), "ink": dayNight('#123d2b', '#d3f0e0') },
        "aiApp": { "ground": dayNight('#f9c6b5', '#5c2c1e'), "ink": dayNight('#56200f', '#ffdccf') },
        "yearZero": { "ground": dayNight('#c9d6f5', '#26315a'), "ink": dayNight('#101a3c', '#dfe6fb') },
        "cat": { "ground": dayNight('#5b3a1a', '#5b3a1a'), "ink": dayNight('#ffe9c2', '#ffe9c2') },
        "doom": { "ground": dayNight('#c8332b', '#b02c25'), "ink": dayNight('#ffffff', '#ffffff') },
        "sock": { "ground": dayNight('#f3cf57', '#d3ae3a'), "ink": dayNight('#43202a', '#43202a') },
        "wood": { "ground": dayNight('#dfb98e', '#6a472a'), "ink": dayNight('#3a2210', '#fbe9d2') },
        "island": { "ground": dayNight('#1f6a72', '#1f5d65'), "ink": dayNight('#f2fbf7', '#f2fbf7') },
        "winter": { "ground": dayNight('#43324f', '#43324f'), "ink": dayNight('#f6edf9', '#f6edf9') },
        "print": { "ground": dayNight('#d8dcd3', '#3a4038'), "ink": dayNight('#23291f', '#e8ece2') },
        "egg": { "ground": dayNight('#cfe6ee', '#23444f'), "ink": dayNight('#123642', '#dcf1f8') },
        "office": { "ground": dayNight('#34527a', '#2c4769'), "ink": dayNight('#f1f6ff', '#f1f6ff') },
        "copy": { "ground": dayNight('#f2b8c9', '#6a2a40'), "ink": dayNight('#4a1228', '#ffe0ea') },
        "basement": { "ground": dayNight('#2f2b52', '#2f2b52'), "ink": dayNight('#ffe9a8', '#ffe9a8') },
        "porcelain": { "ground": dayNight('#2456a6', '#234a8c'), "ink": dayNight('#f3f8ff', '#f3f8ff') },
        "dawn": { "ground": dayNight('#ffcf7a', '#6b4512'), "ink": dayNight('#4a2c05', '#ffecc7') },
        "market": { "ground": dayNight('#b9d68c', '#3b5224'), "ink": dayNight('#22380e', '#e9f6d3') },
        "cement": { "ground": dayNight('#b9b6b0', '#45433f'), "ink": dayNight('#2b2925', '#f0ede6') },
        "village": { "ground": dayNight('#f3dc6b', '#5c4d12'), "ink": dayNight('#3a3006', '#fbf0bd') },
        "soy": { "ground": dayNight('#5a2418', '#5a2418'), "ink": dayNight('#ffd9a0', '#ffd9a0') },
        "blackboard": { "ground": dayNight('#1f5a4c', '#1c4f43'), "ink": dayNight('#f4f8ef', '#f4f8ef') }
      }
    },
    // The bookmark that stands out of a shelf book. Names and values come from the Figma collection “Site / Shelf”.
    "shelf": {
      "new": dayNight('#2b7a58', '#2f7f5d'), "hot": dayNight('#cf3b1e', '#c5391e'), "ink": dayNight('#fffdf5', '#fffdf5')
    },
    // Laid over whatever ground a link or a row has.
    "state": {
      // The tint under the pointer and of a press, the same on every page. The shares are in opacity.state.
      "shade": dayNight('rgb(30 50 90)', 'rgb(235 240 255)'),
      "hover": { "value": "color-mix(in srgb, {colors.state.shade} {opacity.state.hover}, transparent)" },
      "pressed": { "value": "color-mix(in srgb, {colors.state.shade} {opacity.state.pressed}, transparent)" }
    },
    // What darkens or lights the solid button. The shares are in opacity.button.
    "button": {
      "hover": dayNight('rgb(10 25 70)', 'rgb(255 255 255)'),
      "pressed": dayNight('rgb(10 25 70)', 'rgb(10 20 50)')
    },
    "onAccent": {
      "value": {
        "base": "{colors.palette.white}",
        "_osDark": {
          "_system": "{colors.palette.dark}"
        },
        "_dark": "{colors.palette.dark}"
      }
    },
    "accent": {
      "default": {
        "value": {
          "base": "{colors.families.blue.fg}",
          "_osDark": {
            "_system": "{colors.families.blue.fgDark}"
          },
          "_dark": "{colors.families.blue.fgDark}",
          "_accentBlue": {
            "base": "{colors.families.blue.fg}",
            "_osDark": {
              "_system": "{colors.families.blue.fgDark}"
            },
            "_dark": "{colors.families.blue.fgDark}"
          },
          "_accentGreen": {
            "base": "{colors.families.green.fg}",
            "_osDark": {
              "_system": "{colors.families.green.fgDark}"
            },
            "_dark": "{colors.families.green.fgDark}"
          },
          "_accentPurple": {
            "base": "{colors.families.purple.fg}",
            "_osDark": {
              "_system": "{colors.families.purple.fgDark}"
            },
            "_dark": "{colors.families.purple.fgDark}"
          },
          "_accentOrange": {
            "base": "{colors.families.orange.fg}",
            "_osDark": {
              "_system": "{colors.families.orange.fgDark}"
            },
            "_dark": "{colors.families.orange.fgDark}"
          },
          "_accentRose": {
            "base": "{colors.families.rose.fg}",
            "_osDark": {
              "_system": "{colors.families.rose.fgDark}"
            },
            "_dark": "{colors.families.rose.fgDark}"
          },
          "_accentGraphite": {
            "base": "{colors.families.graphite.fg}",
            "_osDark": {
              "_system": "{colors.families.graphite.fgDark}"
            },
            "_dark": "{colors.families.graphite.fgDark}"
          }
        }
      },
      "hover": {
        "value": {
          "base": "{colors.families.blue.hover}",
          "_osDark": {
            "_system": "{colors.families.blue.hoverDark}"
          },
          "_dark": "{colors.families.blue.hoverDark}",
          "_accentBlue": {
            "base": "{colors.families.blue.hover}",
            "_osDark": {
              "_system": "{colors.families.blue.hoverDark}"
            },
            "_dark": "{colors.families.blue.hoverDark}"
          },
          "_accentGreen": {
            "base": "{colors.families.green.hover}",
            "_osDark": {
              "_system": "{colors.families.green.hoverDark}"
            },
            "_dark": "{colors.families.green.hoverDark}"
          },
          "_accentPurple": {
            "base": "{colors.families.purple.hover}",
            "_osDark": {
              "_system": "{colors.families.purple.hoverDark}"
            },
            "_dark": "{colors.families.purple.hoverDark}"
          },
          "_accentOrange": {
            "base": "{colors.families.orange.hover}",
            "_osDark": {
              "_system": "{colors.families.orange.hoverDark}"
            },
            "_dark": "{colors.families.orange.hoverDark}"
          },
          "_accentRose": {
            "base": "{colors.families.rose.hover}",
            "_osDark": {
              "_system": "{colors.families.rose.hoverDark}"
            },
            "_dark": "{colors.families.rose.hoverDark}"
          },
          "_accentGraphite": {
            "base": "{colors.families.graphite.hover}",
            "_osDark": {
              "_system": "{colors.families.graphite.hoverDark}"
            },
            "_dark": "{colors.families.graphite.hoverDark}"
          }
        }
      },
      "soft": {
        "value": {
          "base": "{colors.families.blue.surface}",
          "_osDark": {
            "_system": "{colors.families.blue.surfaceDark}"
          },
          "_dark": "{colors.families.blue.surfaceDark}",
          "_accentBlue": {
            "base": "{colors.families.blue.surface}",
            "_osDark": {
              "_system": "{colors.families.blue.surfaceDark}"
            },
            "_dark": "{colors.families.blue.surfaceDark}"
          },
          "_accentGreen": {
            "base": "{colors.families.green.surface}",
            "_osDark": {
              "_system": "{colors.families.green.surfaceDark}"
            },
            "_dark": "{colors.families.green.surfaceDark}"
          },
          "_accentPurple": {
            "base": "{colors.families.purple.surface}",
            "_osDark": {
              "_system": "{colors.families.purple.surfaceDark}"
            },
            "_dark": "{colors.families.purple.surfaceDark}"
          },
          "_accentOrange": {
            "base": "{colors.families.orange.surface}",
            "_osDark": {
              "_system": "{colors.families.orange.surfaceDark}"
            },
            "_dark": "{colors.families.orange.surfaceDark}"
          },
          "_accentRose": {
            "base": "{colors.families.rose.surface}",
            "_osDark": {
              "_system": "{colors.families.rose.surfaceDark}"
            },
            "_dark": "{colors.families.rose.surfaceDark}"
          },
          "_accentGraphite": {
            "base": "{colors.families.graphite.surface}",
            "_osDark": {
              "_system": "{colors.families.graphite.surfaceDark}"
            },
            "_dark": "{colors.families.graphite.surfaceDark}"
          }
        }
      },
      "surface": {
        "value": {
          "base": "{colors.families.blue.surface}",
          "_osDark": {
            "_system": "{colors.families.blue.surfaceDark}"
          },
          "_dark": "{colors.families.blue.surfaceDark}",
          "_accentBlue": {
            "base": "{colors.families.blue.surface}",
            "_osDark": {
              "_system": "{colors.families.blue.surfaceDark}"
            },
            "_dark": "{colors.families.blue.surfaceDark}"
          },
          "_accentGreen": {
            "base": "{colors.families.green.surface}",
            "_osDark": {
              "_system": "{colors.families.green.surfaceDark}"
            },
            "_dark": "{colors.families.green.surfaceDark}"
          },
          "_accentPurple": {
            "base": "{colors.families.purple.surface}",
            "_osDark": {
              "_system": "{colors.families.purple.surfaceDark}"
            },
            "_dark": "{colors.families.purple.surfaceDark}"
          },
          "_accentOrange": {
            "base": "{colors.families.orange.surface}",
            "_osDark": {
              "_system": "{colors.families.orange.surfaceDark}"
            },
            "_dark": "{colors.families.orange.surfaceDark}"
          },
          "_accentRose": {
            "base": "{colors.families.rose.surface}",
            "_osDark": {
              "_system": "{colors.families.rose.surfaceDark}"
            },
            "_dark": "{colors.families.rose.surfaceDark}"
          },
          "_accentGraphite": {
            "base": "{colors.families.graphite.surface}",
            "_osDark": {
              "_system": "{colors.families.graphite.surfaceDark}"
            },
            "_dark": "{colors.families.graphite.surfaceDark}"
          }
        }
      },
      "surfaceHover": {
        "value": {
          "base": "{colors.families.blue.surfaceHover}",
          "_osDark": {
            "_system": "{colors.families.blue.surfaceHoverDark}"
          },
          "_dark": "{colors.families.blue.surfaceHoverDark}",
          "_accentBlue": {
            "base": "{colors.families.blue.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.blue.surfaceHoverDark}"
            },
            "_dark": "{colors.families.blue.surfaceHoverDark}"
          },
          "_accentGreen": {
            "base": "{colors.families.green.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.green.surfaceHoverDark}"
            },
            "_dark": "{colors.families.green.surfaceHoverDark}"
          },
          "_accentPurple": {
            "base": "{colors.families.purple.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.purple.surfaceHoverDark}"
            },
            "_dark": "{colors.families.purple.surfaceHoverDark}"
          },
          "_accentOrange": {
            "base": "{colors.families.orange.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.orange.surfaceHoverDark}"
            },
            "_dark": "{colors.families.orange.surfaceHoverDark}"
          },
          "_accentRose": {
            "base": "{colors.families.rose.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.rose.surfaceHoverDark}"
            },
            "_dark": "{colors.families.rose.surfaceHoverDark}"
          },
          "_accentGraphite": {
            "base": "{colors.families.graphite.surfaceHover}",
            "_osDark": {
              "_system": "{colors.families.graphite.surfaceHoverDark}"
            },
            "_dark": "{colors.families.graphite.surfaceHoverDark}"
          }
        }
      }
    },
    "notice": {
      "fg": {
        "value": {
          "base": "{colors.palette.amber}",
          "_osDark": {
            "_system": "{colors.palette.darkInk}"
          },
          "_dark": "{colors.palette.darkInk}"
        }
      },
      "bg": {
        "value": {
          "base": "{colors.palette.amberSoft}",
          "_osDark": {
            "_system": "{colors.palette.darkPanel}"
          },
          "_dark": "{colors.palette.darkPanel}"
        }
      }
    },
    "shadow": {
      "overlay": {
        "value": {
          "base": "{colors.palette.shadowDay}",
          "_osDark": {
            "_system": "{colors.palette.shadowNight}"
          },
          "_dark": "{colors.palette.shadowNight}"
        }
      }
    },
    "focus": {
      "ring": {
        "value": "{colors.accent.default}"
      }
    }
  },
  "spacing": {
    "control": {
      "paddingInline": {
        "value": "{spacing.4}"
      },
      "paddingBlock": {
        "value": "{spacing.3}"
      },
      "gap": {
        "value": "{spacing.2}"
      }
    },
    // The least space beside the content. Above 1264px the content is one frame wide and the rest is shared out.
    "frame": {
      "side": { "value": { "base": '22px', "tablet": '32px' } }
    },
    "navigation": {
      "paddingInline": {
        "value": "{spacing.3}"
      },
      "paddingBlock": {
        "value": "{spacing.3}"
      }
    },
    "card": {
      "padding": {
        "value": "{spacing.6}"
      },
      "gap": {
        "value": "{spacing.3}"
      }
    },
    "prose": {
      "blockGap": {
        "value": "{spacing.6}"
      },
      "sectionGap": {
        "value": "{spacing.10}"
      }
    },
    "layout": {
      "gutterNarrow": {
        "value": "{spacing.4}"
      },
      "gutterMobile": {
        "value": "{spacing.5}"
      },
      "gutterTablet": {
        "value": "{spacing.8}"
      },
      "columnGap": {
        "value": "{spacing.6}"
      },
      "sectionGap": {
        "value": "{spacing.16}"
      }
    },
    "code": {
      "padding": {
        "value": "{spacing.5}"
      }
    },
    "table": {
      "cellInline": {
        "value": "{spacing.4}"
      },
      "cellBlock": {
        "value": "{spacing.3}"
      }
    },
    "dialog": {
      "padding": {
        "value": "{spacing.8}"
      }
    },
    "header": {
      "gap": {
        "value": "{spacing.6}"
      },
      "paddingBlockWide": {
        "value": "{spacing.metric.14}"
      },
      "paddingBlockCompact": {
        "value": "{spacing.metric.10}"
      },
      "utilityGap": {
        "value": "{spacing.metric.20}"
      }
    },
    "focus": {
      "inset": {
        "value": "{spacing.metric.4}"
      }
    }
  },
  "radii": {
    "shape": {
      // A row, a header name and a tool.
      "control": {
        "value": "8px"
      },
      "card": {
        "value": "{radii.lg}"
      },
      "panel": {
        "value": "16px"
      },
      "label": {
        "value": "{radii.sm}"
      },
      "pill": {
        "value": "{radii.full}"
      }
    }
  },
  // Titles have one face on every page. The Chinese one is the bundled bold subset, with the reader's own songti behind it.
  "fonts": {
    "heading": {
      "value": {
        "base": '"Vibe Heading Serif", {fonts.readingChinese}',
        "_english": '{fonts.readingEnglish}',
        "_chinese": '"Vibe Heading Serif", {fonts.readingChinese}'
      }
    }
  },
  // Rem sizes follow the reader's browser text setting.
  "fontSizes": {
    "ui": {
      "caption": { "value": ".75rem" },
      "footnote": { "value": ".8125rem" },
      "label": { "value": ".875rem" },
      "subhead": { "value": ".9375rem" },
      "button": byPointer('1rem', '.9375rem')
    },
    "reading": {
      "chinese": { "value": "1.0625rem" },
      "english": { "value": "1.125rem" }
    }
  },
  // How strong the tint of a state is. Accepted design: Figma 1368:2.
  "opacity": {
    "state": { "hover": dayNight('5%', '6%'), "pressed": dayNight('9.5%', '11%'), "current": dayNight('10%', '16%') },
    "button": { "hover": dayNight('8%', '14%'), "pressed": dayNight('16%', '14%') }
  },
  // Three steps, and nothing else casts a shadow but books and pictures: a button, a card, and what lies over the page.
  "shadows": {
    "button": {
      "main": dayNight('inset 0 1px 0 rgb(255 255 255 / .16), 0 1px 3px rgb(20 45 110 / .24)', 'inset 0 1px 0 rgb(255 255 255 / .28), 0 1px 3px rgb(0 0 0 / .28)'),
      "quiet": dayNight('0 0 0 1px rgb(30 50 90 / .13), 0 1px 3px rgb(30 50 90 / .07)', '0 0 0 1px rgb(235 240 255 / .13), 0 1px 3px rgb(0 0 0 / .28)')
    },
    "card": dayNight('0 0 0 1px rgb(30 50 90 / .05), 0 8px 20px -14px rgb(30 50 90 / .22)', '0 0 0 1px rgb(235 240 255 / .06), 0 8px 20px -14px rgb(0 0 0 / .6)'),
    "window": dayNight('0 0 0 1px rgb(30 50 90 / .07), 0 12px 28px -8px rgb(30 50 90 / .2)', '0 0 0 1px rgb(235 240 255 / .1), 0 12px 28px -8px rgb(0 0 0 / .6)'),
    // The same step for what comes from the lower edge of the screen, so its shade falls upwards.
    "sheet": dayNight('0 -8px 28px -8px rgb(30 50 90 / .2)', '0 0 0 1px rgb(235 240 255 / .1), 0 -8px 28px -8px rgb(0 0 0 / .6)')
  },
  "sizes": {
    // The height of every control that a page shows more than once. What is lower than 44px for a finger reaches past its box: see reach.
    "control": {
      "contentsRow": byPointer('40px', '32px'), "outlineRow": byPointer('40px', '28px'), "row": byPointer('44px', '36px'), "menuRow": byPointer('44px', '34px'), "cardRow": byPointer('52px', '48px'),
      "result": byPointer('58px', '52px'), "sectionRow": byPointer('72px', '68px'),
      "button": byPointer('44px', '40px'), "openingButton": { "value": "44px" }, "wideButton": { "value": "48px" },
      "tool": byPointer('44px', '36px'), "searchField": { "value": "44px" }, "choice": byPointer('38px', '34px'), "chip": { "value": "32px" }, "link": byPointer('44px', '32px')
    },
    "size": {
      "actionMin": {
        "value": "{sizes.44}"
      },
      "readerMeasure": {
        "value": "640px"
      },
      "proseMax": {
        "value": "{sizes.704}"
      },
      "frame": {
        "value": "1200px"
      },
      "pageMax": {
        "value": "68rem"
      },
      "readingLayoutMax": {
        "value": "88rem"
      },
      "sidebarCompact": {
        "value": "{sizes.224}"
      },
      "sidebarWide": {
        "value": "{sizes.248}"
      },
      "headerCompact": {
        "value": "{sizes.64}"
      },
      "headerWide": {
        "value": "{sizes.72}"
      },
      "themeControl": {
        "value": "{sizes.88}"
      }
    }
  },
  "borderWidths": {
    "stroke": {
      "subtle": {
        "value": "{borderWidths.1}"
      },
      "focus": {
        "value": "{borderWidths.2}"
      }
    }
  }
});

type Step = readonly [size: string, lineHeight: number];
/** A role's size on phones, from 768px and from 1200px. */
const sized = (phone: Step, tablet: Step, wide: Step) => ({
  "fontSize": { "base": phone[0], "tablet": tablet[0], "wide": wide[0] },
  "lineHeight": { "base": phone[1], "tablet": tablet[1], "wide": wide[1] }
});
const heading = { "fontFamily": "token(fonts.heading)", "fontWeight": 700 } as const;
const plain = { "fontFamily": "token(fonts.ui)" } as const;

export const textStyles = defineTextStyles({
  // Roles of the home page, the three sections and the book pages.
  "section-title": { "value": { ...heading, ...sized(['2.5rem', 1.25], ['3.25rem', 1.25], ['4.25rem', 1.32]) } },
  "panel-title": { "value": { ...heading, ...sized(['2.5rem', 1.25], ['3.25rem', 1.25], ['3.25rem', 1.25]) } },
  "work-title": { "value": { ...heading, ...sized(['1.75rem', 1.36], ['2.25rem', 1.33], ['2.875rem', 1.26]) } },
  "page-title": { "value": { ...heading, ...sized(['1.75rem', 1.36], ['2rem', 1.375], ['2.25rem', 1.33]) } },
  "list-heading": { "value": { ...heading, ...sized(['1.25rem', 1.6], ['1.375rem', 1.45], ['1.375rem', 1.45]) } },
  "item-title": { "value": { ...heading, ...sized(['1.125rem', 1.45], ['1.25rem', 1.5], ['1.25rem', 1.5]) } },
  "lead": { "value": { ...plain, "fontWeight": 400, ...sized(['1.125rem', 1.6], ['1.25rem', 1.6], ['1.25rem', 1.6]) } },
  // Shared reading roles scale with the browser's default text size, independently of chrome/home.
  "reading-body": {
    "value": { "fontFamily": "token(fonts.body)", "fontSize": "1rem", "fontWeight": 400, "lineHeight": "1.75rem", "letterSpacing": "0em" }
  },
  "reading-title": {
    "value": { "fontFamily": "token(fonts.body)", "fontSize": "2rem", "fontWeight": 700, "lineHeight": "2.75rem", "letterSpacing": "0em" }
  },
  "reading-title-compact": {
    "value": { "fontFamily": "token(fonts.body)", "fontSize": "1.75rem", "fontWeight": 700, "lineHeight": "2.5rem", "letterSpacing": "0em" }
  },
  "reading-heading": {
    "value": { "fontFamily": "token(fonts.body)", "fontSize": "1.3125rem", "fontWeight": 700, "lineHeight": "2rem", "letterSpacing": "0em" }
  },
  // Shared chrome role: explicit metrics avoid inheriting locale/prose typography.
  "brand": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "16px",
      "fontWeight": 600,
      "lineHeight": "24px",
      "letterSpacing": "-0.01em"
    }
  },
  "display": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "60px",
      "fontWeight": 600,
      "lineHeight": "64px",
      "letterSpacing": "-0.03em"
    }
  },
  "h1": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "40px",
      "fontWeight": 600,
      "lineHeight": "48px",
      "letterSpacing": "-0.02em"
    }
  },
  "h1-compact": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "32px",
      "fontWeight": 600,
      "lineHeight": "40px",
      "letterSpacing": "-0.02em"
    }
  },
  "h2": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "26px",
      "fontWeight": 600,
      "lineHeight": "34px",
      "letterSpacing": "0.0em"
    }
  },
  "h3": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "20px",
      "fontWeight": 600,
      "lineHeight": "28px",
      "letterSpacing": "0.0em"
    }
  },
  "body": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "18px",
      "fontWeight": 400,
      "lineHeight": "30px",
      "letterSpacing": "0.0em"
    }
  },
  "ui": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "14px",
      "fontWeight": 500,
      "lineHeight": "20px",
      "letterSpacing": "0.0em"
    }
  },
  "small": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "13px",
      "fontWeight": 400,
      "lineHeight": "20px",
      "letterSpacing": "0.0em"
    }
  },
  "caption": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "11px",
      "fontWeight": 500,
      "lineHeight": "16px",
      "letterSpacing": "0.0em"
    }
  },
  "mono": {
    "value": {
      "fontFamily": "token(fonts.mono)",
      "fontSize": "13px",
      "fontWeight": 400,
      "lineHeight": "22px",
      "letterSpacing": "0.0em"
    }
  },
  "zh-title": {
    "value": {
      "fontFamily": "token(fonts.chinese)",
      "fontSize": "30px",
      "fontWeight": 700,
      "lineHeight": "43px",
      "letterSpacing": "0.0em"
    }
  },
  "zh-body": {
    "value": {
      "fontFamily": "token(fonts.chinese)",
      "fontSize": "17px",
      "fontWeight": 400,
      "lineHeight": "30px",
      "letterSpacing": "0.0em"
    }
  },
  "zh-h2": {
    "value": {
      "fontFamily": "token(fonts.chinese)",
      "fontSize": "22px",
      "fontWeight": 700,
      "lineHeight": "34px",
      "letterSpacing": "0.0em"
    }
  },
  "zh-ui": {
    "value": {
      "fontFamily": "token(fonts.chinese)",
      "fontSize": "14px",
      "fontWeight": 500,
      "lineHeight": "22px",
      "letterSpacing": "0.0em"
    }
  },
  "mobile-body": {
    "value": {
      "fontFamily": "token(fonts.body)",
      "fontSize": "17px",
      "fontWeight": 400,
      "lineHeight": "29px",
      "letterSpacing": "0.0em"
    }
  }
});
