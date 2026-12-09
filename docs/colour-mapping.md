# Colour mapping: Felixworks-Frontend to felixworks-ui

Generated from the colour audit of Felixworks-Frontend (85 groups of near-identical values). Every colour in the app has a new home: a primitive here. In components and app code, use the **semantic token** for the job (the "Use instead" column), never the primitive.

Core semantic tokens are in `src/tokens/theme.*.tokens.json`. A role marked * is provisional in the design system: it comes with the first component that needs it. Until then, keep the old variable for that use.

## App variables

| Variable | Where | Was | Primitive | Use instead | Uses |
| --- | --- | --- | --- | --- | --- |
| `--orange` | `:root` | `#fe9a28` | `orange-500` (`#fe9a28`) | fills: `color-bg-accent`; text on the blue wall: `color-text-accent` * | 289 |
| `--dark-blue` | `:root` | `#03233a` | `blue-900` (`#03233a`) | text: `color-text-default`; buttons on beige: `color-bg-action-primary`; the blue wall: `color-bg-page`; navbar, tooltip, toast: `color-bg-inverse` * | 250 |
| `--grey-1` | `:root` | `#eaeaea` | `grey-150` (`#eaeaea`) | lines: `color-border-default-subtle`; hover: `color-bg-field-hover` | 94 |
| `--grey-2` | `:root` | `#aeaeae` | `grey-400` (`#aeaeae`) | field lines: `color-border-field`; other lines: `color-border-default-strong` | 70 |
| `--grey-4` | `:root` | `#a4acb3` | `slate-300` (`#a4acb3`) | icons: `color-icon-muted`; placeholders: `field-placeholder-text` * (component token) | 62 |
| `--cyan` | `:root` | `#4be1e1` | `cyan-400` (`#4be1e1`) | secondary button (beige): `color-bg-action-secondary`; primary button (blue): `color-bg-action-primary`; focus (blue): `color-border-default-focus`; info: `color-bg-info` | 49 |
| `--red` | `:root` | `#eb564f` | `red-500` (`#eb564f`) | fills: `color-bg-danger`; icons: `color-icon-danger`; text: `color-text-danger` | 30 |
| `--beige` | `:root` | `#f7f5f1` | `beige-50` (`#f7f5f1`) | the beige wall: `color-bg-page`; fields on cards: `color-bg-field-on-card` | 28 |
| `--grey-3` | `:root` | `#616f7e` | `slate-600` (`#5d7080`) | `color-text-muted` | 24 |
| `--dark-blue-secondary` | `:root` | `#5d7080` | `slate-600` (`#5d7080`) | `color-text-muted` | 21 |
| `--light-blue` | `:root` | `#6fcce7` | `sky-400` (`#6fcce7`) | titles and icons on dark: `color-text-highlight` *; info: `color-bg-info`; status badges: `color-bg-info-subtle` | 13 |
| `--green` | `:root` | `#86ce8f` | `green-300` (`#86ce8f`) | `color-bg-success` | 12 |
| `--medium-blue` | `:root` | `#2f4053` | `blue-700` (`#2f4053`) | secondary button (blue): `color-bg-action-secondary`; lines (blue): `color-border-default-strong` | 10 |
| `--text` | `:root` | `#222222` | `blue-900` (`#03233a`) | `color-text-default` | 8 |
| `--dark-blue-input` | `:root` | `#08273e` | `blue-850` (`#162a3f`) | fields and cards on the blue wall: `color-bg-field`, `color-bg-card` | 7 |
| `--orange-active` | `:root` | `#be6500` | `orange-700` (`#be6500`) | `color-bg-accent-pressed` | 6 |
| `--orange-hover` | `:root` | `#df7700` | `orange-600` (`#df7700`) | `color-bg-accent-hover` | 5 |
| `--dark-green` | `:root` | `#529758` | `green-600` (`#529758`) | icons: `color-icon-success`; text: `color-text-success` | 4 |
| `--light-green` | `:root` | `#def1e1` | `green-100` (`#dbefdc`) | `color-bg-success-subtle` | 2 |
| `--orange` | `.coperama` | `#159b8b` | `teal-500` (`#159b8b`) | `color-bg-accent` in the coperama theme | 289 |
| `--dark-blue` | `.coperama` | `#294459` | `blue-700` (`#2f4053`) | no override: the coperama theme keeps the Felixworks navy (blue-900). To decide: does Coperama need its own navy? | 250 |

## Every literal value

Hard-coded colours in SCSS, CSS, Vue and TS files, by the primitive they move to. Transparency stays: `rgba(254, 154, 40, .25)` becomes the primitive at that alpha (an `-a{percent}` primitive is added when it is used enough).

| Value | Primitive | Uses | Files |
| --- | --- | --- | --- |
| `#f7f5f1` | `beige-50` | 18 | 8 |
| `#f3f3f3` | `beige-50` (was #f3f3f3, now `#f7f5f1`) | 5 | 3 |
| `#f0f0f0` | `beige-50` (was #f0f0f0, now `#f7f5f1`) | 3 | 2 |
| `#f5f5f5` | `beige-50` (was #f5f5f5, now `#f7f5f1`) | 2 | 2 |
| `#f8f9fa` | `beige-50` (was #f8f9fa, now `#f7f5f1`) | 2 | 2 |
| `#f8f5f5` | `beige-50` (was #f8f5f5, now `#f7f5f1`) | 2 | 2 |
| `#f6f6f6` | `beige-50` (was #f6f6f6, now `#f7f5f1`) | 2 | 2 |
| `#000000` | `black` | 27 | 19 |
| `#a8b9d8` | `blue-200` (alt lilac) | 6 | 4 |
| `#719ece` | `blue-300` | 4 | 1 |
| `#6bacea` | `blue-300` (was #6bacea, now `#719ece`) | 2 | 2 |
| `#61a8ea` | `blue-300` (was #61a8ea, now `#719ece`) | 1 | 1 |
| `#056ab2` | `blue-500` | 5 | 2 |
| `#0280da` | `blue-500` (was #0280da, now `#056ab2`) | 3 | 1 |
| `#1976d2` | `blue-500` (was #1976d2, now `#056ab2`) | 2 | 2 |
| `#005cb2` | `blue-500` (was #005cb2, now `#056ab2`) | 1 | 1 |
| `#044370` | `blue-600` (was #044370, now `#445d79`) | 4 | 3 |
| `#445d79` | `blue-600` | 3 | 3 |
| `#425767` | `blue-600` (was #425767, now `#445d79`) | 2 | 2 |
| `#154365` | `blue-600` (was #154365, now `#445d79`) | 2 | 2 |
| `#47799f` | `blue-600` (was #47799f, now `#445d79`) | 1 | 1 |
| `#3d7b99` | `blue-600` (was #3d7b99, now `#445d79`) | 1 | 1 |
| `#3c6380` | `blue-600` (was #3c6380, now `#445d79`) | 1 | 1 |
| `#3f546d` | `blue-600` (was #3f546d, now `#445d79`) | 1 | 1 |
| `#4a5f6f` | `blue-600` (was #4a5f6f, now `#445d79`) | 1 | 1 |
| `#2f4053` | `blue-700` | 26 | 17 |
| `#2e4153` | `blue-700` (was #2e4153, now `#2f4053`) | 7 | 3 |
| `#364f6a` | `blue-700` (was #364f6a, now `#2f4053`) | 7 | 2 |
| `#2e455f` | `blue-700` (was #2e455f, now `#2f4053`) | 4 | 3 |
| `#263f52` | `blue-700` (was #263f52, now `#2f4053`) | 3 | 3 |
| `#28455d` | `blue-700` (was #28455d, now `#2f4053`) | 3 | 2 |
| `#2e4054` | `blue-700` (was #2e4054, now `#2f4053`) | 3 | 2 |
| `#2b4155` | `blue-700` (was #2b4155, now `#2f4053`) | 2 | 2 |
| `#294459` | `blue-700` (was #294459, now `#2f4053`) | 2 | 1 |
| `#484848` | `blue-700` (was #484848, now `#2f4053`) | 1 | 1 |
| `#3e3e3e` | `blue-700` (was #3e3e3e, now `#2f4053`) | 1 | 1 |
| `#265672` | `blue-700` (was #265672, now `#2f4053`) | 1 | 1 |
| `#0b3250` | `blue-800` (was #0b3250, now `#18344a`) | 12 | 3 |
| `#18344a` | `blue-800` | 5 | 4 |
| `#203447` | `blue-800` (was #203447, now `#18344a`) | 4 | 2 |
| `#2d2d2d` | `blue-800` (was #2d2d2d, now `#18344a`) | 2 | 1 |
| `#20374b` | `blue-800` (was #20374b, now `#18344a`) | 1 | 1 |
| `#1f3345` | `blue-800` (was #1f3345, now `#18344a`) | 1 | 1 |
| `#0e334c` | `blue-800` (was #0e334c, now `#18344a`) | 1 | 1 |
| `#08273e` | `blue-850` (was #08273e, now `#162a3f`) | 22 | 7 |
| `#10253b` | `blue-850` (was #10253b, now `#162a3f`) | 4 | 3 |
| `#162a3f` | `blue-850` | 4 | 3 |
| `#162a3e` | `blue-850` (was #162a3e, now `#162a3f`) | 1 | 1 |
| `#17293e` | `blue-850` (was #17293e, now `#162a3f`) | 1 | 1 |
| `#03233a` | `blue-900` | 50 | 20 |
| `#0c2238` | `blue-900` (was #0c2238, now `#03233a`) | 13 | 4 |
| `#212121` | `blue-900` (was #212121, now `#03233a`) | 3 | 3 |
| `#0b2238` | `blue-900` (was #0b2238, now `#03233a`) | 2 | 2 |
| `#222222` | `blue-900` (was #222222, now `#03233a`) | 1 | 1 |
| `#121c25` | `blue-950` | 3 | 2 |
| `#061320` | `blue-950` (was #061320, now `#121c25`) | 2 | 1 |
| `#00ffff` | `cyan-400` (was #00ffff, now `#4be1e1`) | 10 | 2 |
| `#6fcce7` | `sky-400` | 4 | 3 |
| `#4be1e1` | `cyan-400` | 1 | 1 |
| `#7cd0e8` | `cyan-400` (was #7cd0e8, now `#4be1e1`) | 1 | 1 |
| `#93d7ea` | `cyan-400` (was #93d7ea, now `#4be1e1`) | 1 | 1 |
| `#e2f5fa` | `sky-100` | 4 | 2 |
| `#00abab` | `cyan-600` | 10 | 2 |
| `#dbefdc` | `green-100` | 3 | 2 |
| `#cce2de` | `jade-100` | 2 | 1 |
| `#def1e1` | `green-100` (was #def1e1, now `#dbefdc`) | 1 | 1 |
| `#e5f4e6` | `green-100` (was #e5f4e6, now `#dbefdc`) | 1 | 1 |
| `#c4f5c8` | `green-100` (was #c4f5c8, now `#dbefdc`) | 1 | 1 |
| `#86ce8f` | `green-300` | 3 | 2 |
| `#76d275` | `green-300` (was #76d275, now `#86ce8f`) | 2 | 2 |
| `#a3d9b1` | `green-300` (was #a3d9b1, now `#86ce8f`) | 2 | 2 |
| `#4caf50` | `green-500` | 10 | 5 |
| `#529758` | `green-600` | 3 | 2 |
| `#428f59` | `green-600` (was #428f59, now `#529758`) | 1 | 1 |
| `#198754` | `green-700` | 7 | 3 |
| `#417a46` | `green-700` (was #417a46, now `#198754`) | 6 | 1 |
| `#00701a` | `green-700` (was #00701a, now `#198754`) | 1 | 1 |
| `#3d8c40` | `green-700` (was #3d8c40, now `#198754`) | 1 | 1 |
| `#eeeeee` | `grey-150` (was #eeeeee, now `#eaeaea`) | 24 | 10 |
| `#ececec` | `grey-150` (was #ececec, now `#eaeaea`) | 10 | 6 |
| `#eaeaea` | `grey-150` | 5 | 3 |
| `#edeef0` | `grey-150` (was #edeef0, now `#eaeaea`) | 3 | 2 |
| `#e6e6e6` | `grey-150` (was #e6e6e6, now `#eaeaea`) | 1 | 1 |
| `#f1eee9` | `grey-150` (was #f1eee9, now `#eaeaea`) | 1 | 1 |
| `#e5e5e5` | `grey-150` (was #e5e5e5, now `#eaeaea`) | 1 | 1 |
| `#efece7` | `grey-150` (was #efece7, now `#eaeaea`) | 1 | 1 |
| `#dddddd` | `grey-200` | 26 | 12 |
| `#c4cacf` | `grey-200` (was #c4cacf, now `#dddddd`) | 2 | 2 |
| `#cccccc` | `grey-200` (was #cccccc, now `#dddddd`) | 2 | 1 |
| `#c0c4cc` | `grey-200` (was #c0c4cc, now `#dddddd`) | 2 | 2 |
| `#d2d2d2` | `grey-200` (was #d2d2d2, now `#dddddd`) | 2 | 1 |
| `#d9dada` | `grey-200` (was #d9dada, now `#dddddd`) | 1 | 1 |
| `#dcdcdc` | `grey-200` (was #dcdcdc, now `#dddddd`) | 1 | 1 |
| `#dedede` | `grey-200` (was #dedede, now `#dddddd`) | 1 | 1 |
| `#e7e3dc` | `grey-200` (was #e7e3dc, now `#dddddd`) | 1 | 1 |
| `#d0d0d0` | `grey-200` (was #d0d0d0, now `#dddddd`) | 1 | 1 |
| `#d8d5d5` | `grey-200` (was #d8d5d5, now `#dddddd`) | 1 | 1 |
| `#959595` | `grey-400` (was #959595, now `#aeaeae`) | 8 | 3 |
| `#aeaeae` | `grey-400` | 4 | 4 |
| `#8e8e8e` | `grey-400` (was #8e8e8e, now `#aeaeae`) | 2 | 2 |
| `#939393` | `grey-400` (was #939393, now `#aeaeae`) | 2 | 2 |
| `#bbbbbb` | `grey-400` (was #bbbbbb, now `#aeaeae`) | 1 | 1 |
| `#777777` | `grey-600` (was #777777, now `#737373`) | 3 | 2 |
| `#737373` | `grey-600` | 1 | 1 |
| `#868686` | `grey-600` (was #868686, now `#737373`) | 1 | 1 |
| `#555555` | `grey-600` (was #555555, now `#737373`) | 1 | 1 |
| `#ffcf98` | `orange-200` | 1 | 1 |
| `#ffd7aa` | `orange-200` (was #ffd7aa, now `#ffcf98`) | 1 | 1 |
| `#ffb968` | `orange-300` (was #ffb968, now `#ffbb6e`) | 2 | 1 |
| `#ffbb6e` | `orange-300` | 1 | 1 |
| `#fcb567` | `orange-300` (was #fcb567, now `#ffbb6e`) | 1 | 1 |
| `#fef0dc` | `orange-50` | 3 | 2 |
| `#fff0de` | `orange-50` (was #fff0de, now `#fef0dc`) | 1 | 1 |
| `#ffece5` | `orange-50` (was #ffece5, now `#fef0dc`) | 1 | 1 |
| `#fe9a28` | `orange-500` | 80 | 28 |
| `#fa8805` | `orange-500` (was #fa8805, now `#fe9a28`) | 1 | 1 |
| `#f5a948` | `orange-500` (was #f5a948, now `#fe9a28`) | 1 | 1 |
| `#f09f44` | `orange-500` (was #f09f44, now `#fe9a28`) | 1 | 1 |
| `#df7700` | `orange-600` | 1 | 1 |
| `#e08114` | `orange-600` (was #e08114, now `#df7700`) | 1 | 1 |
| `#be6500` | `orange-700` | 1 | 1 |
| `#fbdddc` | `red-100` | 2 | 2 |
| `#ffd4d2` | `red-100` (was #ffd4d2, now `#fbdddc`) | 2 | 1 |
| `#eb564f` | `red-500` | 24 | 11 |
| `#ff6f60` | `red-500` (was #ff6f60, now `#eb564f`) | 4 | 2 |
| `#ff6a6a` | `red-500` (was #ff6a6a, now `#eb564f`) | 1 | 1 |
| `#dc3545` | `red-600` | 6 | 1 |
| `#e53935` | `red-600` (was #e53935, now `#dc3545`) | 2 | 1 |
| `#9e2531` | `red-800` | 2 | 1 |
| `#382c3d` | `red-900` (was #382c3d, now `#413342`) | 2 | 2 |
| `#a4acb3` | `slate-300` | 4 | 4 |
| `#aaaeb7` | `slate-300` (was #aaaeb7, now `#a4acb3`) | 3 | 3 |
| `#6c757d` | `slate-600` (was #6c757d, now `#5d7080`) | 3 | 3 |
| `#616f7e` | `slate-600` (was #616f7e, now `#5d7080`) | 2 | 2 |
| `#5d7080` | `slate-600` | 2 | 2 |
| `#5e6e7c` | `slate-600` (was #5e6e7c, now `#5d7080`) | 1 | 1 |
| `#159b8b` | `teal-500` | 5 | 1 |
| `#117e72` | `teal-600` | 3 | 1 |
| `#006d5b` | `jade-700` | 7 | 4 |
| `#0d6258` | `teal-700` | 1 | 1 |
| `#183e3d` | `green-900` (was #183e3d, now `#214542`) | 2 | 2 |
| `#ffffff` | `white` | 301 | 87 |
| `#fafafa` | `white` (was #fafafa, now `#ffffff`) | 2 | 2 |
