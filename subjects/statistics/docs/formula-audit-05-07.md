# Formula audit: Lectures 5–7

Source: `Uploaded_lecture05.pdf` through `Uploaded_lecture07.pdf`; numbers are printed slide numbers. Reviewed 303 pages (91 + 85 + 127); proposed 98 new cards (28 + 14 + 56), including formal results stated in exercises. IDs in brackets after a full ID share its `F-Lxx-Sxx-` prefix. Legacy cards have unsuffixed IDs or numeric suffixes. Exercise-only numeric scenarios, substituted values, plots, proof-only algebra, and formulas that have to be solved rather than being stated are not separate cards. An existing card need not be duplicated for a different symbol or lecture. Unstated arbitrary-shape gamma and beta CDFs were not derived.

## Lecture 5 — Continuous distributions (91 pages)

| Page(s) | Formula disposition |
|---|---|
| 1–3 | Title, schedule and roadmap; no formulas. |
| 4–5 | Notation only; normal parameters and standardization are covered at 34/38; gamma-factorial relation at 66. |
| 6–7 | Case prompt and outline; no formulas. |
| 8 | Point probability zero: `F-L05-S01-point`; CLT preview is not a separate formula. |
| 9 | Outline. |
| 10 | PDF nonnegativity, normalization, interval integral and endpoint invariance: `F-L05-S02-pdf-nonnegative` [normalization, interval-density, continuous-endpoints]; point probability `F-L05-S01-point`. |
| 11 | CDF integral `F-L05-S02`; density derivative, interval difference, monotonicity, range, and endpoint limits `F-L05-S02-cdf-derivative` [interval-cdf, cdf-monotonic, cdf-range, cdf-left-limit, cdf-right-limit]. Continuity restates the no-point-mass consequence. |
| 12–17 | Model-specific density inputs, numeric normalization, CDF/interval applications, and plots; no new formal formula. |
| 18 | Median condition as the half-probability quantile `F-L05-S02-quantile`; supplied density and requested CDF are exercise-specific. |
| 19 | Outline. |
| 20 | Continuous expectation `F-L05-S03`; integral of a function and two variance forms `F-L05-S03-function-mean` [variance, variance-moments]; affine rules already `F-L04-S03-transformed-mean` [transformed-variance]. |
| 21–24 | Numeric integration example and model-specific practice, no new rule. |
| 25–26 | Outline and history. |
| 27 | Uniform PDF `F-L05-S04`; CDF, mean and variance `F-L05-S04-cdf` [mean, variance]. |
| 28–29 | Same uniform PDF/CDF and moments; skip normalization/proof substitutions and the intermediate raw second moment. |
| 30–31 | Numeric example and exercise with uniform probabilities and moments. |
| 32–33 | Outline and history; no additional formulas. |
| 34 | Normal density and mean/variance parameters `F-L05-S05-pdf` [normal-mean, normal-variance]. |
| 35 | Stirling and local binomial mass approximation `F-L05-S05-stirling` [binomial-local-normal]; normal PDF restated. Image confirms arrow to an n-dependent term; card uses asymptotic approximation, not a literal fixed limit. |
| 36 | Mean/variance proof. Standard normal PDF is the existing normal PDF at $(0,1)$; skip integration-by-parts steps including the normal PDF derivative in this proof. |
| 37 | Normal 1/2/3-SD coverage `F-L05-S05-empirical-one` [empirical-two, empirical-three]. |
| 38 | $Z$ transform `F-L05-S05`; normal CDF and symmetry `F-L05-S05-cdf` [symmetry]. |
| 39–42 | Tail plot, numerical normal table and worked upper-tail cutoff. The complement operation already appears in `F-L03-S04` / `F-L04-S02-strict-tail`. |
| 43 | Normal interval from two $\Phi$ cutoffs `F-L05-S05-interval-normal`; ignore substitution values. |
| 44 | Interval exercise. |
| 45 | Inverting standardization for a normal percentile `F-L05-S05-2`. |
| 46–48 | Numerical probability exercises and outline. |
| 49 | Binomial/Poisson standardized laws and validity thresholds `F-L05-S06`, `F-L05-S06-binomial-z` [poisson-z, poisson-normal]; integer-cell interpretation and inclusive interval `F-L05-S06-continuity-correction`; two lower tails `F-L05-S06-cc-at-most` [cc-less]. |
| 50 | Cutoff chart confirms inclusive and strict lower tails above, and upper-tail counterparts `F-L05-S06-cc-at-least` [cc-greater]. The table, not the slide's vague directional mnemonic, determines the signs. |
| 51–55 | Numerical approximation examples/exercises, outline and history. |
| 56 | Exponential PDF, CDF, mean and variance `F-L05-S07-pdf` [cdf, mean, variance]; Poisson count law recalled from `F-L04-S08`. |
| 57 | Survival via zero Poisson events `F-L05-S07`; CDF/PDF proof repeats 56. |
| 58 | Mean/variance proof, including intermediate second moment only; no additional card. |
| 59 | Memorylessness `F-L05-S07-2`. |
| 60–65 | Numerical memorylessness and rate/lifetime practice, outline and history. |
| 66 | Erlang PDF, gamma PDF/integral, factorial special case, mean and variance `F-L05-S08-erlang-pdf` [gamma-pdf, gamma-function, gamma-factorial, gamma-mean, gamma-variance]; sum-of-waits representation is the explanation of the same Erlang definition. |
| 67 | Explicit Poisson-sum Erlang CDF `F-L05-S08-erlang-cdf`; skip telescoping steps that reproduce PDF. |
| 68 | Reusable gamma recurrence and scaled integral `F-L05-S08-gamma-recurrence` [gamma-scaled-integral]; proof of moments repeats 66, and raw second moment is an intermediate step. |
| 69–72 | Numeric example, exercise, outline and history. |
| 73 | Weibull PDF, CDF, mean and variance `F-L05-S09-weibull-pdf` [weibull-cdf, weibull-mean, weibull-variance]. Shape 1 gives the covered exponential law at rate $1/\delta$; shape comparisons are interpreted with the hazard at 74. |
| 74 | Hazard definition, exponential/Weibull hazards and survival via cumulative hazard `F-L05-S09-hazard-definition` [exp-hazard, weibull-hazard, hazard-survival]. Log-derivative and integrated log forms are equivalent hazard/survival rewrites; PDF/CDF repeat 73. |
| 75 | Explicit general Weibull raw moment `F-L05-S09-weibull-moment`; specializations to first and second moments are proof steps. |
| 76 | Weibull survival written as a general formula `F-L05-S09-weibull-survival`; skip numeric substitutions. |
| 77–78 | Numeric exercise and history. |
| 79 | Lognormal definition in card cues, density, CDF and moments `F-L05-S09-lognormal-pdf` [lognormal-cdf, lognormal-mean, lognormal-variance]. |
| 80 | Change of variables `F-L06-S08-density-transform` specialized to exponentiation; same density, skip named-variable Jacobian computation. |
| 81 | Normal MGF `F-L06-S08-normal-mgf`; lognormal first/second moment derivation repeats moments or is intermediate algebra. |
| 82 | Beta integral and gamma normalization `F-L05-S09-beta-integral` [beta-gamma]. |
| 83 | Beta PDF, mean and variance `F-L05-S09-beta-pdf` [beta-mean, beta-variance]. Shape parameters $\alpha=\beta=1$ reduce to the unit-uniform density, already covered at 27. |
| 84 | Independent-gamma ratio `F-L05-S09-beta-gamma-ratio`; product, Jacobian and marginalization are distribution-specific proof steps. |
| 85 | Beta integral and recurrence repeat 82 and 68; mean/variance proof and intermediate second moment. |
| 86–91 | Numerical/conceptual exercises, outline, worked case/plot and Q&A; no new formal formulas. |

Existing uniform and exponential quantile cards (`F-L05-S04-quantile`, `F-L05-S07-exp-quantile`) are inverse-CDF extensions; not claimed as separate displayed results in these slides.

## Lecture 6 — Joint distributions (85 pages)

| Page(s) | Formula disposition |
|---|---|
| 1–8 | Administration, notation, context and outlines; no general formula beyond notation. |
| 9 | Joint PMF event, nonnegativity, normalization and region sum: `F-L06-S02-joint-pmf` [joint-nonnegative, joint-mass-total, joint-mass-region]. |
| 10 | Support plot; repeats joint mass nonnegativity and zero outside support. |
| 11 | Joint PDF conditions `F-L06-S02-joint-nonnegative` [joint-density-total]; region integral `F-L06-S02`. |
| 12–19 | Region plot, numerical models and practice, then outline. |
| 20 | Discrete marginals `F-L06-S03`, `F-L06-S03-second-marginal-mass`; continuous marginal `F-L06-S03-marginal-density`. The existing `F-L06-S03-second-marginal-density` is its symmetric counterpart, applied at 35. |
| 21–28 | Numeric row/column sums, plots, marginal exercises and outline; no additional formula. |
| 29 | Discrete conditional PMF `F-L06-S04-conditional-mass`, continuous conditional PDF `F-L06-S04`. Normalization and nonnegativity reuse existing PMF rules on conditional support. |
| 30 | Factorization and unchanged conditional law `F-L06-S04-factorization` [independence-conditional]; density factorization interpreted up to null sets. |
| 31–34 | Support warning, numerical check and applications; no separate formula. |
| 35–37 | Exercise applications of conditional distributions, conditional means (existing `F-L06-S04-conditional-mean-continuous` [conditional-mean-discrete]), and joint/conditional multiplication (`F-L03-S06-joint-conditional`). Exercise-specific joint models and requested distributions are not cards. |
| 38 | Outline. |
| 39 | Pearson correlation `F-L06-S05` preview, no separate historical formula. |
| 40 | Covariance definitions/shortcut and symmetry `F-L06-S05-covariance-definition` [covariance-shortcut, covariance-symmetry]. |
| 41 | Pearson correlation `F-L06-S05`, bounds and perfect linearity `F-L06-S05-correlation-bounds` [perfect-correlation]. Zero correlation caveat illustrated at 43–44. |
| 42–44 | Numeric covariance/correlation, circle counterexample, and conceptual exercise. |
| 45 | Raw joint product moment `F-L06-S05-joint-product-moment-discrete`; other moment calculations are numeric. |
| 46–49 | Visualization and covariance exercises, including a continuous product-moment calculation requested but not stated as a separate formula. |
| 50 | General signal-plus-independent-noise squared correlation `F-L06-S05-signal-noise-r2`. Skip fixed-slope covariance expansion from the exercise setup. |
| 51 | Outline. |
| 52 | Multinomial joint mass `F-L06-S06`, binomial marginal `F-L06-S06-multinomial-marginal`; category and count totals are conditions in the joint model. |
| 53–56 | Numeric multinomial exercises, bivariate-normal history and qualitative properties. No bivariate Gaussian joint PDF stated. Slide 56 says the marginals are normal; this is a model property, not a new PDF formula. |
| 57 | Zero correlation iff independence under joint normality `F-L06-S06-bivariate-normal-independence`. Card does not repeat the overly strong claim that it is the only family in which the implication can hold. |
| 58–62 | Multinomial and bivariate-normal exercises, outline; no symbolic conditional or merged-category law stated. |
| 63–64 | Linear mean and independent/general variance `F-L06-S07-linear-mean` [linear-indep-var, linear-general-var]. |
| 65 | Algebraic proof restatement. |
| 66–67 | iid average mean and variance `F-L07-S03-mean-of-mean` [variance-of-mean], then conceptual precision exercise. |
| 68–72 | Numeric applications and plot; no new formal result. |
| 73 | Equicorrelated mean variance and effective sample size definition `F-L06-S07-equicorrelated-mean-variance` [effective-sample-size]. The solved expression for effective size is not stated. |
| 74–75 | Paired-difference calculation prompt and outline; no new general formula. |
| 76 | One-to-one transformation formula `F-L06-S08-density-transform`; screenshot confirms absolute derivative. Multivariate Jacobian only mentioned, not stated as a general equation. |
| 77 | MGF definition, moments and product `F-L06-S08-mgf` [mgf-moments, mgf-independent-sum]; independent normal reproductive law `F-L06-S08-normal-linear-law` with parameters covered at 63–64; independent Poisson reproductive law `F-L06-S08-poisson-sum-law` named here and applied at 79. |
| 78 | Numeric independent-normal exercise. |
| 79 | Poisson MGF `F-L06-S08-poisson-mgf`; numeric MGF exercise, raw moments already covered. |
| 80–85 | Numeric normal combination and weighting exercises, outline, numeric joint case/heatmap and Q&A. |

## Lecture 7 — Estimation and sampling distributions (127 pages)

| Page(s) | Formula disposition |
|---|---|
| 1–3 | Title, schedule and roadmap. |
| 4–5 | Notation previews: proportion `F-L07-S02-sample-proportion`; standardized mean `F-L07-S03`; bias `F-L07-S04`; SE and estimated SE `F-L07-S03-se-of-mean`, `F-L07-S04-se-estimator` [estimated-mean-se]; MSE `F-L07-S05-mse-decomposition`; likelihood `F-L07-S07-likelihood`. |
| 6–12 | Context, outlines, plots, concepts and vocabulary; no new formula. |
| 13 | Sample mean, variance and proportion `F-L07-S02-sample-mean`, `F-L07-S02`, `F-L07-S02-sample-proportion`. |
| 14–15 | Numerical assembly-line example and dot plot. |
| 16 | Finite-population mean/variance `F-L07-S02-population-mean` [population-variance]; SD square root is the same operation already covered by `F-L02-S02-sample-sd`. |
| 17 | Numeric selected-sample calculation. |
| 18 | Centered sum-of-squares identity `F-L07-S04-centered-ss-identity`; skip substituted data. |
| 19 | Simulation illustration of expectations `F-L07-S03-mean-of-mean`, `F-L07-S04-biased-var-expectation` [sample-variance-expectation]; no new simulation formula. |
| 20–27 | Numeric practice, including pooling ($X/n$ on combined data), numeric plug-in tail, enumeration, outline and sampling distribution definition. |
| 28 | Sample mean expectation/variance `F-L07-S03-mean-of-mean` [variance-of-mean]. |
| 29 | CLT standardized variable `F-L07-S03`, sampling law `F-L07-S03-clt-mean-law`, exactly normal for normally distributed observations; $n\ge30$ is a rule of thumb, not a guarantee. |
| 30–34 | Motivation, numerical illustration and exercises. |
| 35 | Difference-of-means normal law and z score `F-L07-S03-difference-normal-law` [difference-z]; standalone known-variance SE `F-L10-S02`. |
| 36 | Difference expectation/variance `F-L07-S03-difference-mean` [difference-variance]; independence argument and normal shape repeat 35. |
| 37–39 | Worked numeric difference and exercise. |
| 40 | Sample total mean/variance already `F-L07-S03-sum-mean` [sum-variance]; approximate law and precision asked for this scenario. |
| 41 | Normal approximation for sample proportion `F-L07-S03-proportion-normal-law` based on proportion moments `F-L07-S03-proportion-mean` [proportion-variance]; uniform bound `F-L07-S03-bernoulli-variance-bound`. |
| 42–44 | Numerical Poisson/CLT comparison, difference exercise and outline; exact sum rule previously covered. |
| 45 | Unbiasedness `F-L07-S04-unbiasedness`; bias `F-L07-S04`. |
| 46–47 | Unbiased mean and sample variance, centered squared-deviation identity `F-L07-S03-mean-of-mean`, `F-L07-S04-sample-variance-expectation` [centered-ss-identity]; skip proof expansions and intermediate sums. |
| 48 | Numeric two-observation estimator exercise. |
| 49 | General SE and mean SE, including estimated version `F-L07-S04-se-estimator` [estimated-mean-se], `F-L07-S03-se-of-mean`. |
| 50 | Numeric SE exercise. |
| 51 | Bootstrap SE definition given verbally (sample SD of replicate statistics): `F-L07-S04-bootstrap-se`. |
| 52 | Mean SE at 49 repeated conceptually. |
| 53 | Divisor-$n$ estimator and expectation `F-L07-S07-normal-variance-mle`, `F-L07-S04-biased-var-expectation`; estimator is valid as a statistic outside normality, MLE label requires normality. |
| 54 | Unbiased linear weight condition and variance `F-L07-S04-linear-estimator-unbiased` [linear-estimator-var]; optimal weights are requested, not supplied. |
| 55 | Expected squared mean and unbiased adjustment `F-L07-S04-squared-mean-expectation` [unbiased-squared-mean]. |
| 56 | Plug-in Bernoulli variance expectation `F-L07-S04-plugin-bernoulli-var-expectation`; corrected estimator requested but not stated. |
| 57 | Pooled variance `F-L10-S03`; normal sample/pooled variance sampling variances `F-L07-S04-normal-sample-variance-var` [pooled-variance-var]. |
| 58 | Outline. |
| 59 | MSE definition and decomposition `F-L07-S05-mse-definition` [mse-decomposition]; MVUE qualitative criterion. |
| 60 | Bias/variance illustration. |
| 61 | Midrange `F-L07-S05-midrange`; skip numeric means. |
| 62 | Qualitative comparison of variances; no universal inequality stated. |
| 63 | MSE and unbiased-variance ratios under the lecture convention `F-L07-S05-relative-efficiency` [relative-efficiency-unbiased]; the sample-size ratio interpretation is a reciprocal of the same ratio under inverse-$n$ variance, not a separate estimator. |
| 64 | Approximate normal sample median variance `F-L07-S05-normal-median-var`; sample mean variance already covered. |
| 65 | Worked relative efficiencies and numeric examples; the displayed $2/\pi$ is a specialization of 63–64, not an independent formula. |
| 66–67 | Strict MSE crossover `F-L07-S05-biased-estimator-win`; verbal discussion repeats it. |
| 68 | Normal variance table confirmed visually: corrected variance formula/moments already covered (`F-L07-S02`, `F-L07-S04-sample-variance-expectation` [normal-sample-variance-var]), divisor-$n$ statistic `F-L07-S07-normal-variance-mle`, its bias/variance/MSE `F-L07-S05-variance-n-bias` [variance-n-var, variance-n-mse], and divisor-$(n+1)$ statistic/bias/variance/MSE `F-L07-S05-variance-nplus1-estimate` [variance-nplus1-bias, variance-nplus1-var, variance-nplus1-mse]. |
| 69–74 | Numeric comparison/table and MSE/weighting exercises; inverse-variance weight optimum requested, not stated. |
| 75 | Scaled variance estimator MSE `F-L07-S05-scaled-variance-mse`; optimal divisor not supplied in exercise (see table result 68). |
| 76 | Uniform maximum moments and unbiased adjustment `F-L07-S05-uniform-max-mean` [uniform-max-second-moment, uniform-max-unbiased]. Remaining estimators are worked or candidate cases. |
| 77–79 | Fixed-$n$ shrinkage example (including its data-specific polynomial), outline, and history. |
| 80 | One-parameter and multivariate moment systems `F-L07-S06-mom-equation` [mom-system], the latter stated in words. |
| 81 | Exponential MoM rate `F-L07-S06-exponential-mom`. Same answer as MLE but different derivation prompted. |
| 82 | Poisson mean and MoM equation referenced; exercise asks for the estimator rather than stating it (same statistic as `F-L07-S07-poisson-mle`). |
| 83 | Uniform MoM estimator asked here and stated on 105 (`F-L07-S06-uniform-mom`). |
| 84 | Gamma moments repeat 5.66; estimators requested, not stated. Second sample raw moment covered by the general MoM card. |
| 85 | Power density and mean `F-L07-S06-power-density` [power-mean]; MoM estimate requested, not stated. |
| 86 | Geometric model already in L4; reciprocal sample mean explicitly stated as MoM estimate `F-L07-S06-geometric-mom`. The three-trial survival is numeric specialization. |
| 87 | Rayleigh PDF, mean and second moment `F-L07-S06-rayleigh-density` [rayleigh-mean, rayleigh-second-moment]; moment estimators requested, not stated. |
| 88–89 | Outline and history. |
| 90 | Likelihood `F-L07-S07-likelihood`, log likelihood `F-L07-S07`, maximum definition `F-L07-S07-mle-argmax`. |
| 91 | Poisson model/data example. |
| 92 | Grouped Poisson likelihood, log likelihood, and estimator `F-L07-S07-grouped-poisson-likelihood` [grouped-poisson-loglik, grouped-poisson-mle]; first-derivative algebra is part of the same derivation. |
| 93 | Numeric likelihood curve. |
| 94 | Expected count from the fitted PMF `F-L07-S07-fitted-expected-count`; skip the substituted Poisson table. |
| 95 | Bernoulli log likelihood and MLE `F-L07-S07-bernoulli-loglik` [bernoulli-mle]; product factors are Bernoulli mass terms from L4. Skip derivative equation as derivation of MLE. |
| 96 | Numeric likelihood curve. |
| 97 | Invariance `F-L07-S07-invariance`; taking a square root is an example. |
| 98 | Normal log likelihood and mean/variance MLEs `F-L07-S07-normal-loglik` [normal-mean-mle, normal-variance-mle]; skip differentiation steps. |
| 99 | Numeric comparison; MLE bias/expectation repeated from 53/68, square root from invariance. |
| 100 | Regular MLE asymptotic unbiasedness, consistency, score/curvature variance, and normal law `F-L07-S07-mle-asymptotic-unbiased` [mle-consistency, fisher-variance, fisher-hessian-variance, mle-asymptotic-normal]; invariance repeats 97. |
| 101 | Bernoulli normal approximation and estimator variance from 41; curvature algebra illustrates the bound rather than adding a new estimation rule. |
| 102 | Qualitative caveats. |
| 103–104 | Stated exponential and Poisson MLE results `F-L07-S07-exponential-mle` [poisson-mle]; model log likelihoods are requested derivations. |
| 105 | Uniform max MLE `F-L07-S07-uniform-mle` (optimizer requested given data), MoM upper limit `F-L07-S06-uniform-mom` (stated), maximum mean `F-L07-S05-uniform-max-mean`. Likelihood support requested, not stated. |
| 106 | Known-mean normal variance MLE `F-L07-S07-normal-known-mean-variance-mle`; derived SD and survival requested, covered by invariance. |
| 107 | Power density repeated and power MLE `F-L07-S07-power-mle`. |
| 108 | Censoring contributes density for a failure and survival for a right-censored time: exponential PDF/survival slots `F-L05-S07-pdf`, `F-L05-S07`; censoring-adjusted rate `F-L07-S07-censored-mle`; overall likelihood and log likelihood requested rather than given. |
| 109 | Grouped binomial MLE `F-L07-S07-grouped-binomial-mle` (eight trials per group in the exercise). Requested log likelihood and SE do not state distinct formulas. |
| 110 | Grouped Poisson MLE and estimated SE `F-L07-S07-grouped-poisson-mle` [grouped-poisson-se]; invariant rate and event transforms requested only. |
| 111 | Outline. |
| 112 | Posterior mean point estimate in words `F-L07-S08-posterior-mean`. |
| 113 | Qualitative illustration. |
| 114 | Posterior proportionality `F-L07-S08-posterior-proportional`; do not invent an additional normalized posterior formula. |
| 115–116 | Beta–binomial posterior and its mean `F-L07-S08-beta-posterior` [bayes-point]. Credible interval and prior/data weights are shown numerically only. |
| 117–119 | Plots and conceptual exercise; no general formula. |
| 120–121 | Beta–binomial formulas restated; weighted representation requested or specialized to numerical mean/data. |
| 122 | Gamma–Poisson posterior `F-L07-S08-gamma-poisson-posterior`; prior mean/variance and Poisson SE already `F-L05-S08-gamma-mean` [gamma-variance], `F-L07-S07-grouped-poisson-se`. Posterior mean and weight calculation requested. |
| 123 | Normal–normal posterior precision and mean `F-L07-S08-normal-posterior-precision` [normal-posterior-mean] verified visually; credible interval and required sample size requested, not stated. |
| 124–127 | Outline, numeric case, visualization and Q&A; no new formula. |

Page images consulted to resolve extraction/notation: L5 pp.35, 50; L6 p.76; L7 pp.68, 123. No unresolved extraction uncertainty for the in-scope results. Page-specific requested derivations and numerical-only examples were deliberately not treated as sources of additional formal cards.
