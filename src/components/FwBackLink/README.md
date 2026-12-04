# FwBackLink

The "Terug naar …" link at the top of a detail page: an orange arrow and an underlined label, lined up with the page content.

Built from spec: [Felixworks design system](https://claude.ai/artifact/42TqiFFiDa2DSRPjfAch5D), `components/FwBackLink`, version 1796378812-356b.

## Use

```vue
<FwBackLink :label="t('event.backToPlanning')" to="/client/planning" />
<FwBackLink :label="t('manage.pools.backToPools')" :to="{ path: '/manage-pools', query: route.query }" />
<FwBackLink :label="t('twoFactorAuthentication.login.backToLogin')" @click="backToCredentials" />
```

- `to`: navigates through vue-router when the app has it; `href`: a plain link; neither: a button that emits `click`.
- One per page, above the content. It sits flush: the arrow starts on the content edge (4px padding; the start margin takes back that and the 1px button border), and the hover tint reaches 5px into the gutter.
- FwButton `clear` underneath: hover and press tint, focus ring, 40px high. The colour is `back-link-color` (orange on every wall; 2.0:1 on beige, kept on request).

## Skeleton

`skeleton`: FwSkeleton shapes in the real sizes while the data loads, `aria-busy` on the root, nothing to click. See the Skeleton story.

## Differences from the spec

None.
