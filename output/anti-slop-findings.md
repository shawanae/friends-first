# Anti-slop lint findings

Historical snapshot from before the November 5, 2026 cleanup. The current
`pnpm lint` run passes with **0 diagnostics**. The counts and line numbers below
record the original findings for reference.

- Command: `pnpm lint`
- Exit code: `1`
- Diagnostics: **459**

## By rule

| Rule | Count |
| --- | ---: |
| `anti-slop(require-readable-spacing)` | 352 |
| `anti-slop(require-safety-comment-for-type-assertion)` | 79 |
| `anti-slop(no-runtime-typeof)` | 16 |
| `anti-slop(no-array-filter-map)` | 5 |
| `anti-slop(no-unknown-parameters)` | 3 |
| `anti-slop(no-known-value-widening)` | 3 |
| `anti-slop(no-unsafe-dictionary-type)` | 1 |

## By file

| File | Count |
| --- | ---: |
| `app/friends-first.tsx` | 363 |
| `lib/friends-first-pdf.ts` | 58 |
| `components/ui/chart.tsx` | 18 |
| `components/ui/sidebar.tsx` | 10 |
| `components/ui/carousel.tsx` | 4 |
| `components/ui/drawer.tsx` | 2 |
| `components/ui/aspect-ratio.tsx` | 1 |
| `components/ui/input-group.tsx` | 1 |
| `components/ui/toggle-group.tsx` | 1 |
| `hooks/use-mobile.ts` | 1 |

## Full findings

### app/friends-first.tsx (363)

- **35:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **36:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **41:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **44:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **46:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **47:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **51:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **53:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **53:31** `anti-slop(no-known-value-widening)` — The explicit open dictionary type on binding `blankAnswers` discards known type evidence. Keep inference, validate with `satisfies`, or use a named owner contract.
- **73:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **75:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **76:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **87:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **91:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **99:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **113:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **128:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **137:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **138:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **147:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **148:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **158:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **168:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **170:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **172:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **238:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **239:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **241:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **251:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **262:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **280:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **289:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **289:57** `anti-slop(no-known-value-widening)` — The explicit open dictionary type on binding `legacyTradeoffResponses` discards known type evidence. Keep inference, validate with `satisfies`, or use a named owner contract.
- **297:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **306:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **439:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **448:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **496:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **501:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **502:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **508:11** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **521:19** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **523:19** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **526:19** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **536:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **538:14** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **567:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **568:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **647:19** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **661:19** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **684:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **689:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **693:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **695:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **698:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **702:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **706:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **809:11** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **872:51** `anti-slop(no-known-value-widening)` — The explicit open dictionary type on binding `pdfQuestionLabels` discards known type evidence. Keep inference, validate with `satisfies`, or use a named owner contract.
- **955:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **958:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **961:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **964:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **970:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **971:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **971:7** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **975:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **980:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **981:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **982:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **984:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **988:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **995:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **998:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1003:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1024:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1082:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1098:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1100:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1103:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1104:10** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **1126:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1127:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1128:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **1129:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1135:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1138:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1140:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1146:34** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1147:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1152:18** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1155:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1155:20** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1158:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1169:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1170:24** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1179:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1184:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1196:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1199:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1205:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1206:31** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1210:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1211:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1215:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1221:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1223:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1226:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1228:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1230:7** `anti-slop(no-array-filter-map)` — Avoid consecutive array `filter` and `map` passes. Prefer `.values().filter(...).map(...).toArray()` where iterator helpers are supported, or a single `flatMap`/mutating reducer. Preserve callback ordering, indexes, and filtering semantics.
- **1232:25** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1234:34** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1237:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1240:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1240:9** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **1243:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1245:24** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1250:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1251:26** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1255:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1257:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1258:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1266:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1266:34** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1268:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1269:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1277:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1289:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1295:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1298:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1301:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1357:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1359:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1362:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1364:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1365:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1367:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1385:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1396:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1398:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1400:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1412:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1417:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1428:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1433:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1437:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1438:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1445:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1446:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1454:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1458:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1462:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1463:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1464:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1467:8** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1469:8** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1471:8** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1471:44** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1473:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1477:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1480:8** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1482:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1489:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1491:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1494:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1497:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1516:34** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1547:17** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1583:23** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1626:23** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1735:18** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1793:14** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1796:25** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1805:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **1827:21** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1838:21** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1900:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1904:23** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1955:10** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **1959:23** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2107:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2133:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2141:15** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2151:15** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2159:29** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2166:23** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2185:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2189:18** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2217:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2220:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2226:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2237:17** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2260:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2312:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2315:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2319:36** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2325:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2331:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2337:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2348:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2350:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2352:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2353:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2354:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2355:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2356:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2356:35** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2358:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2358:37** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2360:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2360:39** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2362:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2378:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2387:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2389:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2390:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2391:23** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2394:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2394:26** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2397:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2400:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2401:25** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2402:12** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2404:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2405:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2405:29** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2407:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2409:11** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2409:39** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2412:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2418:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2422:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2423:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2425:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2429:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2433:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2435:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2437:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2439:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2440:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2443:41** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2445:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2447:41** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2449:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2451:11** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2451:54** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2454:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2456:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2457:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2473:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2476:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2478:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2481:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2483:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2488:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2490:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2491:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2495:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2497:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2499:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2504:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2505:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2507:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2510:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2512:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2515:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2517:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2523:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2525:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2529:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2531:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2535:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2537:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2538:30** `anti-slop(no-array-filter-map)` — Avoid consecutive array `map` and `filter` passes. Prefer `.values().map(...).filter(...).toArray()` where iterator helpers are supported, or a single `flatMap`/mutating reducer. Preserve callback ordering, indexes, and filtering semantics.
- **2543:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2544:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2549:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2550:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2552:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2555:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2557:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2562:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2564:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2567:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2569:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2573:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2575:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2578:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2580:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2585:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2587:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2591:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2593:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2596:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2598:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2603:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2609:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2616:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2624:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2627:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2629:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2632:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2634:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2638:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2643:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2644:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2646:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2652:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2653:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2655:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2656:30** `anti-slop(no-array-filter-map)` — Avoid consecutive array `map` and `filter` passes. Prefer `.values().map(...).filter(...).toArray()` where iterator helpers are supported, or a single `flatMap`/mutating reducer. Preserve callback ordering, indexes, and filtering semantics.
- **2661:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2662:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2667:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2668:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2670:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2714:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2716:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2727:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2728:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2741:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2749:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2753:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2782:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2784:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2785:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2789:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2790:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2793:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2795:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2797:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2818:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2820:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2820:28** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **2823:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2837:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2912:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2990:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2991:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2996:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2997:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **2998:21** `anti-slop(no-array-filter-map)` — Avoid consecutive array `map` and `filter` passes. Prefer `.values().map(...).filter(...).toArray()` where iterator helpers are supported, or a single `flatMap`/mutating reducer. Preserve callback ordering, indexes, and filtering semantics.
- **3001:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3004:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3016:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3017:21** `anti-slop(no-array-filter-map)` — Avoid consecutive array `map` and `filter` passes. Prefer `.values().map(...).filter(...).toArray()` where iterator helpers are supported, or a single `flatMap`/mutating reducer. Preserve callback ordering, indexes, and filtering semantics.
- **3020:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3023:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3035:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3036:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3039:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3039:29** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3042:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3045:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3046:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3229:29** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3324:29** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **3448:24** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3536:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3560:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3564:25** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3592:25** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **3616:22** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### lib/friends-first-pdf.ts (58)

- **8:12** `anti-slop(no-unsafe-dictionary-type)` — This dictionary's unknown value type gives callers no concrete value contract. Use an owner/schema-derived value type; parse external payloads before insertion.
- **10:27** `anti-slop(no-unknown-parameters)` — Parameter `value` leaves input unparsed. Accept a named domain type; run the expected schema or parser at the I/O boundary before calling this function.
- **11:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **12:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **12:28** `anti-slop(no-unknown-parameters)` — Parameter `value` leaves input unparsed. Accept a named domain type; run the expected schema or parser at the I/O boundary before calling this function.
- **17:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **18:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **20:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **22:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **23:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **25:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **26:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **28:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **63:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **67:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **70:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **81:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **82:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **84:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **85:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **88:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **96:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **97:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **127:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **129:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **138:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **139:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **148:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **150:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **152:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **159:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **163:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **168:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **173:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **176:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **177:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **190:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **199:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **209:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **214:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **215:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **247:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **251:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **256:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **258:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **262:9** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **267:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **269:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **273:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **281:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **284:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **288:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **290:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **323:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **327:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **329:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **332:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **336:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.

### components/ui/chart.tsx (18)

- **13:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **103:26** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **105:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **157:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **158:20** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **235:29** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **257:28** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **332:12** `anti-slop(no-unknown-parameters)` — Parameter `payload` leaves input unparsed. Accept a named domain type; run the expected schema or parser at the I/O boundary before calling this function.
- **335:7** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **341:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **350:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **350:20** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **352:22** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **352:30** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **356:5** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **356:27** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **358:22** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **359:7** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### components/ui/sidebar.tsx (10)

- **49:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **76:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **78:25** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **79:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **109:5** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **134:11** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **192:13** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.
- **513:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **534:7** `anti-slop(no-runtime-typeof)` — A `typeof` check narrows a representation without establishing its contract. Parse input at its I/O boundary, then branch on the domain value.
- **629:11** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### components/ui/carousel.tsx (4)

- **13:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **14:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **15:1** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **61:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.

### components/ui/drawer.tsx (2)

- **37:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
- **106:3** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.

### components/ui/aspect-ratio.tsx (1)

- **12:9** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### components/ui/input-group.tsx (1)

- **56:15** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### components/ui/toggle-group.tsx (1)

- **43:14** `anti-slop(require-safety-comment-for-type-assertion)` — This type assertion has no `SAFETY:` justification. State the checked invariant immediately before the assertion or its containing statement.

### hooks/use-mobile.ts (1)

- **10:7** `anti-slop(require-readable-spacing)` — Expected blank line before this statement.
