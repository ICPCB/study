# Formula audit: Lectures 11–12

Sources: `Uploaded_lecture11.pdf` (89 pages) and `Uploaded_lecture12.pdf` (94 pages), using the printed PDF page numbers. Every page has a disposition. Coverage is against the three formula TSVs and the legacy `recall.json`, plus the 45 new rows (18 + 27). An ID shorthand such as `S04/slope-normal` means `F-L11-S04-slope-normal` under Lecture 11 or `F-L12-S04-slope-normal` under Lecture 12. Full IDs are written where they are legacy or cross-lecture. Repeated formulas point back to their first detailed entry below. Worked substitutions, data values, routine proof manipulations, and equivalent algebraic rewrites of the same card are not new formulas.

## Lecture 11: Simple Linear Regression and Correlation

| Page(s) | Disposition |
| --- | --- |
| 1–3 | Title, schedule, roadmap; no formula. |
| 4 | Regressor and response sample means: existing `F-L07-S02-sample-mean` applies to each; skip example substitutions. |
| 5 | Centered sums $S_{xx},S_{yy},S_{xy}$: `S03/sxx`, `S03/syy`, `S03/sxy`; computational forms: `S03/syy-short`, `S03/sxy-short`; cross-product bound $S_{xy}^2\le S_{xx}S_{yy}$: `S03/sxy-bound`. $SS_T=S_{yy}$ is the same definition under its regression name; $S_{yy}/(n-1)=s_y^2$ is the existing sample variance `F-L07-S02`. Nonnegativity and the constant-data equality case follow directly from the sum of squares; no separate card. |
| 6 | Mean response `S02/mean-response`; fitted line `S06/fit-point`; residual `F-L11-S02`; estimated error variance `F-L11-S03-2`, with $\hat\sigma^2=MS_{Res}$. Error normality is a condition of `S02/model`, not a second model card. |
| 7 | Residual squares `S03/ssres`; slope SE `S04/se-slope`; null of zero slope/zero population correlation is specified in `F-L11-S05` and `S08/correlation-test`. Decomposition `S07/decomposition`; F–t relation `S05/f-t`; $R^2$ `S07/explained-fraction`; Pearson $r$ `F-L11-S08`. |
| 8 | Slope `F-L11-S03`, intercept `S03/intercept`; sampling laws `S04/slope-normal`, `S04/intercept-normal`; error-variance pivot and expectation `S04/error-variance-pivot`, `S04/error-variance-mean`; slope SE `S04/se-slope`, CIs `S05/slope-ci`, `S05/intercept-ci`. $T_0$ `F-L11-S05` and cutoff `S05/slope-reject`; regression F and F–t equivalence `S05/regression-f`, `S05/f-t`. Both $R^2$ forms `S07/explained-fraction`, `F-L11-S07`; $R^2=r^2$ `S07/r-squared`; $r$ from slope is inverse of `S08/slope-from-r`, not separate; r test `S08/correlation-test`. $[0,1]$ and $[-1,1]$ are range conditions, not extra computational cards. |
| 9 | Fit and mean response as p.6, leverage expression `S06/leverage`; mean CI `F-L11-S06` and new-observation PI `F-L11-S06-2`. New observation is same model `S02/model` plus independent fresh error. |
| 10–13 | Case question, outline, motivation, outline. On p.12 skip the specific numeric historical multiple-regression fit, not a general formula. |
| 14–15 | Fixed-design normal model `S02/model`, mean response `S02/mean-response`; p.15 asks to apply p.14, no new formula. |
| 16–17 | Outline and history; no formula. |
| 18–19 | Least-squares loss `S03/least-squares-loss`, slope/intercept as p.8, means and sums as pp.4–5, prediction/residual as p.6. Setting the derivatives to zero is covered by the fitted normal equations at p.24; p.19 illustrates vertical residuals only. |
| 20 | Candidate-line residual and objective repeat pp.6 and 18 under candidate notation; fixed-variance normal log-likelihood `S03/normal-log-likelihood`. |
| 21 | Numeric residual-square illustration; skip the two fitted lines and calculations. |
| 22–23 | Derivation of slope/intercept. Normal equations in raw sums are rearrangements of p.24; derivative coefficients, centering algebra and Hessian determinant $4nS_{xx}$ are proof steps, not additional recipes. Raw computational $S_{xx}$ `S03/sxx-short` and $S_{xy}$ `S03/sxy-short` explicitly stated at p.23. |
| 24 | Normal equations $\sum e_i=\sum x_ie_i=0$: `S03/residual-sum`, `S03/residual-cross-sum`; centered fitted line `S03/centered-fit`; centroid property and centered orthogonality are restatements of these equations. Skip curing check calculations. |
| 25–30 | Centroid/residual illustration, worked fit, plot and practice. Means, sums, line and normal equations repeat pp.4–6, 18, 24; no new formal formula. |
| 31 | Outline. |
| 32 | Coefficient expectations `S04/intercept-mean`, `S04/slope-mean`; slope and intercept variances `F-L11-S04`, `S04/intercept-variance`. Error variance p.6; residual SS `S03/ssres` and computational residual SS `S03/ssres-short`. |
| 33 | Slope law and variance repeat pp.8 and 32. Skip intermediate representation $\hat\beta_1=\sum c_iY_i$ with $c_i=(x_i-\bar x)/S_{xx}$ and the three weight sums used to prove these results. |
| 34 | $\operatorname{Cov}(\bar Y,\hat\beta_1)=0$: `S04/response-slope-covariance`; intercept mean/variance repeat p.32. Numeric intercept and centered fitted-value SE estimates are examples. The exact general intercept SE formula already in `S04/intercept-se` is implied by pp.8, 32, 34; the course does not print it explicitly in that form here. `S04/coefficient-covariance` is derivable from this slide but the slide explicitly gives covariance of the **response mean** with slope, not covariance of **intercept** with slope. |
| 35 | Simulation illustrates p.8 slope law; no new formal expression. |
| 36 | $E(SS_{Res})=(n-2)\sigma^2$ `S04/expected-residual-ss`; error variance unbiasedness and chi-square law repeat p.8. Squared-slope computational form is equivalent to `S03/ssres-short`; $E(S_{yy})$ and $E(\hat\beta_1^2 S_{xx})$ are intermediate expectations in this proof. |
| 37–41 | Illustration of lost degrees of freedom, numeric residual SD, residual plot, and residual/SE exercises; repeat pp.6–8, 24, 32. Skip simulation and substitutions, and generic square-root conversion already covered by `F-L02-S02-sample-sd`. |
| 42 | Outline. |
| 43–44 | Slope t statistic and two-sided cutoff `F-L11-S05`, `S05/slope-reject`; p.44 gives the general nonzero null. Normal score with true $\sigma$ and normal-over-scaled-chi-square manipulations are proof steps here; regression chi-square pivot separately retained at p.8. |
| 45 | Numeric null-distribution plot; skip cutoffs for this specific example. |
| 46 | Regression F statistic under zero slope `S05/regression-f`; F–t equivalence `S05/f-t`; decomposition `S07/decomposition`. $MS_R=SS_R/1$ is already explicit in the regression F card. |
| 47–49 | Numeric slope test and slope/F practice; repeat pp.43–46. |
| 50 | Outline. |
| 51–52 | Slope CI `S05/slope-ci`; pivot is `F-L11-S05` with the true slope as target. Skip pivotal-inequality manipulations and CI/test duality restatement. |
| 53–54 | CI/test graph and worked interval; no new formula. |
| 55 | Conceptual CI/PI comparison, no new formula. |
| 56 | Mean fitted response `S06/fit-mean`, its variance `S06/fit-variance` and t pivot `S06/fit-pivot`. Fit, centered fit, leverage and CI repeat pp.6, 9, 24. |
| 57 | Prediction-error variance `S06/prediction-variance`; PI repeats p.9. Future-observation model repeats p.14. Mean-zero prediction error follows by subtracting identical means; unnamed t pivot is described but not given as a displayed equation. |
| 58–60 | Numeric interval bands and practice; no new formula. |
| 61–63 | Outline, residual-plot interpretations and exercise; no new formula. |
| 64 | Decomposition and both $R^2$ forms as p.8; $SS_T=S_{yy}$ as p.5. $SS_R=SS_T-SS_{Res}$ is the same decomposition rearranged. |
| 65 | Explained residual-free sum of squares from fitted deviations `S07/regression-ss-deviations`; computational $SS_R=\hat\beta_1S_{xy}$ `S05/regression-ss` (square-slope and cross-product-square rewrites equivalent). Skip the one-point deviation split and cross-term cancelation as proof steps. |
| 66–70 | One-point illustration, derivation and worked value of $R^2$, then exercises. p.67's $R^2$ endpoints are consequences of the formula, no extra card. |
| 71 | Outline. |
| 72 | Pearson $r$ `F-L11-S08` and t test `S08/correlation-test`; equivalence to slope test is the same statistic under corresponding assumptions. |
| 73 | Slope from $r$ `S08/slope-from-r`; inverse standardized slope is equivalent. $SS_{Res}=(1-r^2)S_{yy}$ `S08/residual-ss-from-r`; $R^2=r^2$ repeats p.8. |
| 74 | $F_0$ directly from $R^2$ (equivalently $r^2$): `S08/regression-f-from-r2`. The rest rewrites the previous t test and scaled residual variance as proof. |
| 75 | Worked cutoff for $|r|$ only, not a stated general cutoff formula. |
| 76–80 | Correlation scatter plots, causation discussion, exercises, outline. No new formal formula. |
| 81 | Lists transformations $\ln y,1/x,\sqrt{x},\ln x$ but no general fitted equation is stated. |
| 82–84 | Logistic concept explicitly omits formula; exercise prompts do not state transformed or logistic fitted equations. Ordinary fit repeats p.6. |
| 85–89 | Outline, numeric case fit/plot/inversion, Q&A. Skip specific operating-point calculation and numeric coefficients. |

## Lecture 12: One-Way Analysis of Variance

| Page(s) | Disposition |
| --- | --- |
| 1–3 | Title, schedule, roadmap; no formula. |
| 4 | Effects definition `S03/anova-effect`; iid normality is a condition of `S03/anova-model`, not a second model card. |
| 5–6 | Total size `S04/anova-n`; treatment total `S04/treatment-total`, treatment mean `S04/treatment-mean`, grand total `S04/grand-total`, weighted grand mean `S04/weighted-grand-mean`. Direct grand mean $T/N$ is the same average expressed using the grand total; no additional card. Skip tiny example. |
| 7 | Residual `S08/anova-residual`; critical-value notation is applied in pp.37 and 61. |
| 8 | $SS_T$, $SS_E$ `S04/sst`, `S04/sse`; treatment SS `F-L12-S04`; three df `S04/anova-df`; mean squares `S05/ms-treatment`, `S05/ms-error`; F ratio `F-L12-S05`. Computational forms `S06/anova-c`, `S06/anova-total-short`, `S06/anova-treatment-short`, `S04/sse-difference`. Model and constraint `S03/anova-model`, `S03/effects-constraint`; hypotheses `F-L12-S03`, `S03/anova-alternative`; decision `S05/anova-f-null`, `S05/anova-f-reject`; expected mean squares `S05/expected-mse`, `S05/expected-mstr`. |
| 9 | Fisher LSD threshold and pairwise cutoff `S07/fisher-lsd`, `S07/fisher-lsd-rule`. Residual and within-group sum `S08/anova-residual`, `S08/anova-residual-sum`; skip numerical examples and qualitative checks. |
| 10–12 | Case question, outline, motivating example. p.12 instantiates the formulas stated generally at p.13; skip numeric substitutions. |
| 13 | Number of pairs `S01/pair-count`, independent false-positive probability `S01/family-error`, union bound for those tests `S01/family-bound`. Treat the complement/product chain as derivation; do not assert independence for tests sharing a group. |
| 14–21 | Family-wise simulation, exercise, outlines, terminology, history, design goal and practice. No new formal formula. |
| 22 | Fixed-effects normal model `S03/anova-model`. |
| 23 | Unweighted overall population mean `S03/anova-overall-mean`; effect and constraint `S03/anova-effect`, `S03/effects-constraint`. $E(Y_{ij})=\mu_i$, $V(Y_{ij})=\sigma^2$ are restatements of the fixed normal-error model. Skip alternate weighted effects convention (explicitly identified as another convention), and equivalent parameterization $Y_{ij}=\mu_i+\varepsilon_{ij}$. |
| 24 | Balanced fitted effect `S03/balanced-effect-estimate`; omit numeric estimated effects. |
| 25–27 | Null `F-L12-S03` and alternative `S03/anova-alternative`; all effects zero is equivalent to the null, and common variance is a model condition. p.26 applies hypotheses/df and p.27 tests assumptions, no new formulas. |
| 28 | Outline. |
| 29 | SS components as p.8; identity `S04/anova-identity`; treatment/grand means and total size repeat p.5. |
| 30–31 | Split an individual deviation and cancel cross products to prove p.29. Skip these intermediate expansions and the example values; residual sum independently retained at p.9. |
| 32–33 | ANOVA degrees of freedom `S04/anova-df`; relation $N-1=(a-1)+(N-a)$ is embodied by that card. Within-treatment chi-square law `S05/anova-error-chi`; within-group single-sample variance pivot repeats `F-L08-S04`; exact error sum from group sample variances `S06/grouped-sse`. Grand and weighted treatment deviation sums cancel by existing mean definitions in the df proof. |
| 34–36 | Numerical degrees-of-freedom illustration, practice, outline; no new formula. |
| 37 | Omnibus ANOVA ratio, mean squares, null law and rejection as p.8. |
| 38–40 | Expected error/treatment mean squares as p.8, balanced treatment formula only. Expected sums of squares here are rescalings used in the proofs; variance/squared-term expansions and numeric illustration are not new formulas. |
| 41 | Between-treatment scaled chi-square under $H_0$ `S05/anova-treatment-chi`; residual law p.33; independent scaled chi-squares F construction `F-L10-S05-f-construction`. Independence follows from normal sample means and within-group deviations; repeat F null law. |
| 42 | Joint-density and Jacobian derivation of p.43. Skip intermediate joint densities, inverse transform and its derivative; no standalone ANOVA formula. |
| 43 | Final general F PDF `S05/f-density`; skip the proof's scaled gamma integral (change of variable in `F-L05-S08-gamma-function`), temporary constants, and $F_{2,12}$ numeric special case. No F CDF is stated. |
| 44 | Mean of F `S05/f-mean`, with domain $\nu_2>2$; density plots and tabulated examples skipped. |
| 45 | $T^2\sim F_{1,\nu}$ `S05/t-square-law`; right-tail F critical value as squared t quantile `S05/f-critical-from-t`; pooled t equivalence for two groups `S05/anova-f-t`. Skip two-group treatment SS simplification and pooled-MSE identification as intermediate proof forms of existing treatment SS and pooled variance. |
| 46–47 | ANOVA right-tail p-value `S05/anova-p`; SS, df, MSs, F ratio/law and their expectations repeat pp.8, 29, 33. |
| 48–51 | Numeric F plot and ANOVA calculation/lookup exercises; no new general formula. |
| 52–59 | Outline and coating example/practice: pp.54, 56–57 repeat p.5 totals/means and p.8 computation. p.57 expansions and alternate terms using $N\bar y_{..}^{\,2}$ are algebraically the same computing formulas, not extra cards. Numeric conclusions and examples skipped. |
| 60 | Outline. |
| 61–62 | LSD threshold/rule as p.9; all-groups t pivot `S07/fisher-lsd-t`; ordinary per-comparison interval `S07/fisher-lsd-ci`. Difference-of-means expectation/variance are common-variance specializations of `F-L07-S03-difference-mean` and `F-L07-S03-difference-variance`; known-variance z step and $t$ tail area are derivation of the retained pivot and rule. |
| 63 | Equal-size means bars $\bar y_{i.}\pm LSD/2$ are a visualization device for pairwise decisions, not confidence intervals or a separate test. Skip plot values. |
| 64–68 | LSD examples, exercises, outline; no new formal formula. |
| 69–70 | Residual and zero-sum property as p.9. One-way least-squares loss `S08/anova-least-squares`; fitted group mean already `S04/treatment-mean`. Skip derivative equation, repeated residual SS and qualitative assumption checks. |
| 71–76 | Residual plots and exercises, outline, fixed/random interpretation; no new general equation. |
| 77 | Random-effects variance `S09/random-anova-variance`, within-group covariance `S09/random-anova-covariance`, intraclass correlation `S09/random-anova-correlation`, variance of group mean `S09/random-anova-group-mean-var`, expected treatment MS `S09/random-anova-mean-square`, truncated variance-component estimate `S09/random-anova-component`, and variance-component null `S09/random-anova-null`. Reuse `S05/expected-mse` for error-MSE expectation; random normal laws are conditions on this model, and the centered group SS expectation is a proof step. |
| 78–81 | Random-effects worked illustration, classification practice, blocking concept and randomized run order; no additional general formula. |
| 82 | RCBD additive model `S09/blocked-model`, block effects constraint `S09/block-constraint`; treatment, block and residual SS `S09/block-treatment-ss`, `S09/block-ss`, `S09/block-error-ss`; residual MS `S09/block-error-ms`, df allocation `S09/block-df`, error SS without adjustment `S09/block-unadjusted-sse`. The F ratio is the same mean-square ratio as `F-L12-S05` with RCBD adjusted error MS. Skip the expanded deviation/cross-products proof. The printed one-way df line contains a typo (see below). |
| 83–85 | Numeric blocking comparison, design practice, and explicit three-piece SS identity `S09/block-decomposition` on p.85 (also expressed by the p.82 component equation). $N=ab$ follows here from one observation in each treatment–block cell. |
| 86–94 | Outlines, numeric case ANOVA/plots/conclusion, course wrap-up and Q&A; no new formula. pp.87–91 instantiate the hypotheses, totals, means, computation and F decisions already covered. |

## Image checks and source caveats

Visually checked dense or degraded extraction against the original page images: L11 pp.8–9, 33, 36, 44, 56–57, 65, 73–74; L12 pp.5, 8, 23, 33, 38–39, 41–43, 45, 57, 62, 70, 77, 82. No unreadable pages or unresolved mathematical extraction ambiguities remain. L12 p.82 prints $(b-1)+(a-1)(b-1)=b(a-1)=N-a$ for one-way error df. The middle term is a source typo: the left side equals $a(b-1)=ab-a=N-a$. Retain the separately correct RCBD degrees of freedom and the one-way error SS identity. L11 p.34 explicitly states covariance of $\bar Y$ with $\hat\beta_1$; do not cite that slide as printing the formula for covariance of $\hat\beta_0$ with $\hat\beta_1$.
