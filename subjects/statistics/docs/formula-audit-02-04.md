# Formula audit: Lectures 2–4

Sources: `Uploaded_lecture02.pdf`, `Uploaded_lecture03.pdf`, `Uploaded_lecture04.pdf`; page numbers are the printed slide numbers. Compared against the three formula TSVs and legacy `recall.json`. **New** marks rows supplied separately. An existing ID can cover the same rule with relabeled variables, equivalent notation, or a broader domain. Numeric examples, repeated proof steps, illustrative graphics, and unstated distribution-specific CDFs are not new cards.

| Lecture | Pages audited | New rows |
|---|---:|---:|
| 2 | 81 | 12 |
| 3 | 70 | 5 |
| 4 | 82 | 20 |
| Total | 233 | 37 |

## Lecture 2 — Descriptive statistics

| Page(s) | Disposition |
|---|---|
| 1–3 | Title, schedule and roadmap; no formula. |
| 4 | Notation, range $x_{\max}-x_{\min}$ (`F-L02-S02-range`), IQR $Q_3-Q_1$ (`F-L02-S04-iqr`). |
| 5 | Notation, including CV $100\% s/\bar x$ (`F-L02-S02-cv`). |
| 6–12 | Case introduction, outlines, motivation and recap diagrams; labels only. |
| 13 | Arithmetic sample mean $\bar x=\sum_i x_i/n$ (`F-L07-S02-sample-mean`); explicit add-the-observations notation is the same expression. |
| 14–15 | Numeric mean calculation and two illustrated samples; no new formula. |
| 16 | Definitional sample variance $\sum_i(x_i-\bar x)^2/(n-1)$ (`F-L07-S02`); shortcut using only totals $[\sum_i x_i^2-(\sum_i x_i)^2/n]/(n-1)$ (**new** `F-L02-S02-variance-raw`). |
| 17 | Third sample-variance form $[\sum_i x_i^2-n\bar x^2]/(n-1)$ (`F-L02-S02-variance-short`). Skip squared-deviation expansion and $\sum_i x_i=n\bar x$ (proof algebra and rearrangement of mean). |
| 18 | Numeric variance substitution, repeats p. 17. |
| 19 | $s=\sqrt{s^2}$ and $R=x_{\max}-x_{\min}$ (`F-L02-S02-sample-sd`, `F-L02-S02-range`). |
| 20 | Numeric examples of p. 19. |
| 21 | Notation and prose on unbiasedness of $s^2$; not a separate estimator formula (definition on p. 16). |
| 22 | Numeric sample-versus-population example; no new formula. |
| 23 | Median described in prose (formal odd/even formulas on p. 57); mode and percentile described without a computation formula. |
| 24 | Numeric median/mode example. |
| 25 | $Q_1,Q_2,Q_3$ as the lower-half, overall, and upper-half medians (precise indexing on pp. 57–58), and IQR $Q_3-Q_1$ (`F-L02-S04-iqr`). Percentile levels are labels, not extra calculation rules. |
| 26–28 | Numeric quartile/mode examples and exercise; no new formula. |
| 29 | Exact frequency-table size $n=\sum_i f_i$, mean $\bar x=\sum_i f_i x_i/n$, variance $s^2=[\sum_i f_i x_i^2-n\bar x^2]/(n-1)$ (**new** `F-L02-S02-frequency-total`, `F-L02-S02-frequency-mean`, `F-L02-S02-frequency-variance`). These weights are counts at exact observed values, not grouped-class approximations. |
| 30–32 | Frequency-table context, numeric substitution and exercise. |
| 33 | Class midpoint $m_i=(x_i+x_{i+1})/2$ (`F-L08-S02-group-midpoint`), approximate mean $\sum f_i m_i/n$ (`F-L08-S02-group-mean`), and approximate variance $[\sum f_i m_i^2-n\bar x_g^2]/(n-1)$ (**new** `F-L02-S02-midpoint-variance-short`; `F-L08-S02-group-variance` covers the separate centered form). Total repeats p. 29. |
| 34–36 | Numeric class midpoint calculations, histogram illustration and exercise. |
| 37 | Category proportion $\hat p_i=f_i/n$ (`F-L07-S02-sample-proportion`; same calculation for a category versus its complement), and $\sum_i\hat p_i=1$ (**new** `F-L02-S02-proportions-total`); total repeats p. 29. |
| 38–40 | CI/CD context, numeric category proportions and exercise. |
| 41 | $CV=100\% s/\bar x$ (`F-L02-S02-cv`). |
| 42–45 | Numeric CV comparison, exercise and network-stall example of mean/median robustness. |
| 46–50 | Recap/outline, stem-and-leaf procedure, example and exercise; no reusable numeric formula. |
| 51 | Histogram class width $\approx(x_{\max}-x_{\min})/k$ for $k$ classes (**new** `F-L02-S03-histogram-width`); relative frequency $f_i/n$ (`F-L03-S01-relative-frequency`, same ratio with group membership as the event). |
| 52–56 | Shape descriptions, exercises, recap and outline; no new formula. |
| 57 | Endpoints $x_{\min}=x_{(1)}$ and $x_{\max}=x_{(n)}$ (**new** `F-L02-S04-ordered-min`, `F-L02-S04-ordered-max`); odd $Q_2=x_{((n+1)/2)}$ and even $Q_2=(x_{(n/2)}+x_{(n/2+1)})/2$ (`F-L02-S04-odd-median`, `F-L02-S04-even-median`). The sorted chain is notation. |
| 58 | Lower/upper-half median definitions, with $m=\lfloor n/2\rfloor$ embedded in `F-L02-S04-q1` and `F-L02-S04-q3`; $IQR=Q_3-Q_1$ (`F-L02-S04-iqr`). Five-number tuple is a list of those statistics. |
| 59 | Box plot repeats IQR and illustrates whiskers; precise endpoints on p. 60. |
| 60 | $LF=Q_1-1.5IQR$, $UF=Q_3+1.5IQR$ (`F-L02-S04-lower-fence`, `F-L02-S04`); whisker extrema among observations on/in fences (`F-L02-S04-lower-whisker`, `F-L02-S04-upper-whisker`); strict outside-fence test $x<LF$ or $x>UF$ (**new** `F-L02-S04-outlier-rule`). Equality with observed min/max in absence of outliers is a special case of the whisker formulas. |
| 61–65 | Numeric outlier/box plot, exercise, recap and outline. |
| 66 | Three-sigma control-chart limits in the Lecture 1 recap, $\bar x\pm3\hat\sigma$ (**new** `F-L02-S05-three-sigma-limits`); card uses center line $c$ and the SD of what is plotted, without inventing a subgroup-specific estimator. |
| 67 | Time-plot exercise. |
| 68 | Sample Pearson $r=S_{xy}/\sqrt{S_{xx}S_{yy}}$ (`F-L11-S08`, where the $S$ terms are the centered sums on the slide), and $-1\le r\le1$ (**new** `F-L02-S05-correlation-range`). |
| 69–73 | Numeric correlation example/plot, exercise, recap and outline. |
| 74–75 | Normal probability reference line $x_{(i)}\approx\mu+\sigma z_i$ (`F-L02-S06-normal-probability-line`); no expected-order-score formula stated. |
| 76–81 | Discussion, recap, outline, grouped case data/computations and Q&A. |

## Lecture 3 — Probability

| Page(s) | Disposition |
|---|---|
| 1–3 | Title, schedule and roadmap; no formula. |
| 4–5 | Notation: set operations (formal on p. 13), factorial and permutation (p. 22), combinations (p. 24), and joint independence product (`F-L03-S07`). |
| 6–7 | Case introduction and outline; no formula. |
| 8 | Probability bounds (`F-L03-S04-probability-range`); empirical frequency $k/n$ (`F-L03-S01-relative-frequency`) illustrated by flips; long-run interpretation (Bernoulli convergence also shown in L4 p. 34, **new** `F-L04-S05-bernoulli-frequency-limit`). Zero/one endpoint illustrations are not general converses about impossible/certain events outside this setting. |
| 9–12 | Motivation, outline, experiment/sample-space definitions and concrete sample spaces; sample-space rosters are notation/examples rather than calculation formulas. |
| 13 | Set-builder definitions of $A\cup B$, $A\cap B$, $A'=S\setminus A$ (**new** `F-L03-S02-union-set`, `F-L03-S02-intersection-set`, `F-L03-S02-complement-set`); mutual exclusion $A\cap B=\varnothing$ (`F-L03-S02-disjoint`). $A\subseteq S$ and $e\in A$ are notation for event membership. |
| 14–21 | Venn and tree examples, exercises, outline; numeric cardinalities and tree count only (p. 17 illustrates $\lvert S\rvert-\lvert A\rvert$ counting the complement, and p. 19 illustrates the multiplication rule). No general De Morgan identity or two-event difference $A\setminus B$ formula spotted; their existing cards are not evidence they are stated here. |
| 22 | Counting product $\prod_i n_i$ (`F-L03-S03-product-rule`), full arrangements $n!$ (**new** `F-L03-S03-full-permutation`), partial ordered $n!/(n-r)!$ (`F-L03-S03-permutation`), multiset $n!/\prod_i n_i!$ (`F-L03-S03-multiset`). The existing replacement-sequence $k^r$ is the equal-stage specialization and not separately stated here. |
| 23 | Ordering/multiset exercise, no new formula. |
| 24 | $C_r^n=\binom nr=n!/[r!(n-r)!]$ (`F-L03-S03`) and explicit conversion $C_r^n=P_r^n/r!$ (**new** `F-L03-S03-combinations-from-permutations`). |
| 25–29 | Numeric marked/unmarked subset count (generalized by existing `F-L03-S03-subset-count`; only numeric illustration here), equally-likely ratio example, exercises and outline. |
| 30 | Equally-likely probability $P(E)=\lvert E\rvert/N$ (`F-L03-S02-equally-likely`); $1/N$ is the singleton case, not separate. Axioms $P(S)=1$, $0\le P(E)\le1$, and disjoint additivity (`F-L03-S04-certain`, `F-L03-S04-probability-range`, `F-L03-S04-additivity`). |
| 31 | $P(\varnothing)=0$, $P(E')=1-P(E)$, and monotonicity $A\subseteq B\Rightarrow P(A)\le P(B)$ (`F-L03-S04-empty`, `F-L03-S04`, `F-L03-S04-monotonicity`). |
| 32–34 | Loaded-die example, exercise and outline. |
| 35 | Two-event inclusion–exclusion (`F-L03-S05-union-two`); disjoint reduction already covered by additivity and empty-event cards. |
| 36 | Three-event inclusion–exclusion (`F-L03-S05-union-three`). |
| 37 | $P(B\mid A)=P(A\cap B)/P(A)$ for $P(A)>0$ (`F-L03-S05` with events interchanged). |
| 38–42 | Numeric conditional table/diagram, exercises and outline. |
| 43 | Joint chain $P(A\cap B)=P(B\mid A)P(A)=P(A\mid B)P(B)$ (`F-L03-S06-joint-conditional`, interchangeable event labels); binary total probability (`F-L03-S06-binary-total`). No general dependent three-event chain stated here; pre-existing `F-L03-S06-triple-joint` goes beyond the display. |
| 44 | General partition total probability $P(B)=\sum_i P(B\mid E_i)P(E_i)$ (`F-L03-S06`). |
| 45–49 | Numeric conditioning/total-probability examples, exercises and outline. |
| 50 | $P(A\mid B)=P(A)$ and the relabeled counterpart $P(B\mid A)=P(B)$ (given a positive conditioning probability), jointly covered by `F-L03-S07-conditional-independence`; joint product `F-L03-S07`. |
| 51–52 | Independence and disjointness exercises/discussion. |
| 53 | Independent series and parallel reliability: $P(C_1)P(C_2)$ and $1-(1-P(C_1))(1-P(C_2))$ (`F-L03-S07-series`, `F-L03-S07-parallel`). |
| 54–57 | Numeric parallel example, exercises/outline; no symbolic general parallel extension stated in the three-component exercise. |
| 58 | Bayes with compact $P(B)$ denominator (`F-L03-S08`) and the expanded total-probability denominator (`F-L03-S08-bayes-expanded`); proof repeats conditional/multiplication rules. |
| 59–65 | Numeric posterior/total-probability examples, base-rate discussion, exercises and outline. |
| 66 | Random variable as a real-valued map; indicator illustration is numeric. No outcome-to-mass sum explicitly stated in this bridge. |
| 67–68 | Random variable exercise and outline. |
| 69 | Three independent station-product example instantiates `F-L03-S07-series`; numeric complement instantiates `F-L03-S04`. |
| 70 | Q&A. |

## Lecture 4 — Discrete random variables

| Page(s) | Disposition |
|---|---|
| 1–3 | Title, schedule and roadmap; no formula. |
| 4 | Notation repeats PMF, CDF, mean and variance. $\sigma=\sqrt{V(X)}$ (**new** `F-L04-S03-standard-deviation`), distinct from the sample SD rule. |
| 5–9 | Distribution notation, case introduction, outlines and motivation. |
| 10 | PMF $f(x)=P(X=x)$ and $\sum_x f(x)=1$ (`F-L04-S02-pmf`, `F-L04-S02-normalization`); $f(x)\ge0$ (**new** `F-L04-S02-pmf-nonnegative`). Discrete outcome-to-mass summation is not displayed on this page. |
| 11 | $F(x)=P(X\le x)=\sum_{x_i\le x} f(x_i)$ (`F-L04-S02`); mass as CDF jump (`F-L04-S02-cdf-jump`); CDF range, monotonicity, right continuity, and upper-end limit (**new** `F-L04-S02-cdf-range`, `F-L04-S02-cdf-monotone`, `F-L04-S02-cdf-right-limit`, `F-L04-S02-cdf-upper-limit`). The lower-end limit is not stated here. |
| 12–16 | Numeric bit-error PMF and CDF, plots, and exercises. Discrete intervals and tails are exercise applications of the CDF; `F-L04-S02-interval`, `F-L04-S02-strict-tail`, `F-L04-S02-inclusive-tail` already cover applicable general rules. Do not extract rounded numbers as exact equalities (p. 14 groups x=3 and up after rounding). |
| 17 | Outline. |
| 18 | Discrete mean, centered variance, raw-moment variance, mean of a function, affine mean and affine variance (`F-L04-S03-expectation`, `F-L04-S03-weighted-variance`, `F-L04-S03`, `F-L04-S03-function-mean`, `F-L04-S03-transformed-mean`, `F-L04-S03-transformed-variance`). |
| 19–23 | Numeric moments, PMF plot, exercises and outline; no new formula. |
| 24–25 | Uniform history and illustration: favorable/total and singleton $1/N$ already covered by `F-L03-S02-equally-likely`; die/card fractions are numeric. |
| 26 | Uniform mass $1/n$ on arbitrary $n$ values (`F-L04-S04-generic-uniform-mass`); consecutive-integer count $n=b-a+1$ (**new** `F-L04-S04-integer-support-size`), hence mass $1/(b-a+1)$ (`F-L04-S04`); mean $(a+b)/2$ and variance $[(b-a+1)^2-1]/12$ (`F-L04-S04-mean`, `F-L04-S04-variance`). No distribution-specific CDF stated. |
| 27 | Uniform flat PMF repeats p. 26. |
| 28–29 | Proof: arithmetic-series and square-sum identities are algebra tools, shifted moments are intermediate calculations, final mean/variance restate p. 26. |
| 30–33 | Numeric uniform example, exercise, outline and binomial history. |
| 34 | Illustrated Bernoulli LLN: sample success fraction approaches $p$ (**new** `F-L04-S05-bernoulli-frequency-limit`); no rate/bound stated. |
| 35 | Binomial PMF $\binom nx p^x(1-p)^{n-x}$, mean $np$ and variance $np(1-p)$ (`F-L04-S05-pmf`, `F-L04-S05-mean`, `F-L04-S05-variance`). No distribution-specific CDF stated. |
| 36 | Example PMF graphic and shape, not a new rule. |
| 37 | Individual Bernoulli mean $p$ and variance $p(1-p)$ (**new** `F-L04-S05-bernoulli-mean`, `F-L04-S05-bernoulli-variance`). Sum of indicators is the count construction; general sum mean and independent sum variance already in `F-L06-S07-linear-mean` and `F-L06-S07-linear-indep-var`. Final binomial moments repeat p. 35. |
| 38–42 | Numeric PMF/tail examples, plot, exercises and outline. Skip numeric cutoff substitutions; general at-least-one binomial complement already in `F-L04-S05`, not separately stated here. |
| 43–44 | Geometric history illustration and numeric count/wait comparisons. |
| 45 | Geometric PMF $(1-p)^{x-1}p$, mean $1/p$, variance $(1-p)/p^2$ (`F-L04-S06`, `F-L04-S06-geo-mean`, `F-L04-S06-geo-variance`); memorylessness printed via strict lower tail, equivalent to the survival-memorylessness card (`F-L04-S06-geo-memory`). |
| 46 | Repeats PMF; the stated consecutive-mass factor $1-p$ describes the same PMF's shape. |
| 47 | Geometric-series differentiation is a proof tool; mean repeats p. 45. |
| 48 | Distinct geometric moments $E[X(X-1)]=2(1-p)/p^2$ and $E(X^2)=(2-p)/p^2$ (**new** `F-L04-S06-geo-factorial-second`, `F-L04-S06-geo-raw-second`); skip algebraic differentiation intermediate and repeated variance. |
| 49 | Numeric tail and memorylessness example. `F-L04-S06-geo-tail` generalizes the worked survival calculation; no independent CDF formula is printed. Graphic labels the second waiting threshold inconsistently with its prose; see source notes below. |
| 50–51 | Exercise and negative-binomial history. |
| 52 | Negative-binomial PMF, mean and variance (`F-L04-S06-2`, `F-L04-S06-negbin-mean`, `F-L04-S06-negbin-variance`); distribution as the sum of $r$ independent geometric waits (**new** `F-L04-S06-negbin-geometric-sum`, formal sum also on p. 53). |
| 53 | Sum construction and proof reuse the cards on p. 52; no separate mean/variance restatements. |
| 54–58 | Numeric PMF/CDF calculation, plot, exercises and outline; no symbolic negative-binomial CDF. |
| 59–61 | History, illustrated forward/inverse sampling, dependence discussion. |
| 62 | Hypergeometric PMF (`F-L04-S07`), $p=K/N$ and mean $np$ (`F-L04-S07-mean`), variance $np(1-p)(N-n)/(N-1)$ (`F-L04-S07-variance`; correction factor included, not a duplicate card here); binomial rule of thumb $n/N<0.1\Rightarrow\operatorname{Bin}(n,K/N)$ approximation (**new** `F-L04-S07-binomial-approx`). |
| 63 | Marginal draw success $K/N$ equals the marked fraction and gives a Bernoulli mean (`F-L04-S07-mean`, `F-L04-S05-bernoulli-mean`); indicator count and linearity proof are not new formulas. |
| 64 | Joint marked-draw probability $K(K-1)/[N(N-1)]$ and pairwise indicator covariance $-p(1-p)/(N-1)$ (**new** `F-L04-S07-two-marked-draws`, `F-L04-S07-draw-covariance`). Variance-of-sum expansion also covered by `F-L06-S07-linear-general-var` (pairs counted once with factor two there); final variance repeats p. 62. |
| 65–68 | Numeric hypergeometric and binomial-approximation example, exercises and outline. |
| 69 | History mentions rare-binomial limit; formal parameter scaling stated on p. 74. |
| 70 | Illustrated history. Ornamental expression in the artwork is not a valid Poisson PMF; skip in favor of the formally typeset p. 71. |
| 71 | Short-interval one-arrival approximation $P(X_{\Delta t}=1)\approx\lambda\Delta t$ (**new** `F-L04-S08-one-short-interval`). The other process assumptions are qualitative. Poisson PMF, mean and variance (`F-L04-S08`, `F-L04-S08-mean`, `F-L04-S08-variance`). |
| 72 | Numeric PMF graphic/shape. |
| 73 | Poisson $E[X(X-1)]=m^2$, $E(X^2)=m^2+m$ for $m=\lambda t$ (**new** `F-L04-S08-factorial-second`, `F-L04-S08-raw-second`); skip exponential series as proof tool and final moment restatements. |
| 74 | Numeric Poisson example plus explicit binomial-to-Poisson limit under $n\to\infty$, $p\to0$, $np$ fixed (**new** `F-L04-S08-binomial-poisson-limit`). |
| 75–79 | PMF plot, exercises and outline. |
| 80–82 | Numeric case resolution, tail plot and Q&A; complement tail is an application, not an additional formula. |

## Image checks and source notes

- Inspected slide images for L2 pp. 16, 33, 68; L3 p. 58; and L4 pp. 25, 34, 44, 45, 49, 52, 60, 62, 64, 70. These resolved collapsed fractions, the scope of radicals, binomial coefficients, the memorylessness label, and text embedded in artwork.
- L4 p. 45 really prints strict `<` on both sides of its memorylessness identity; the existing strict-survival identity states the same remaining-wait law. On p. 49, the figure's conditional label reads $P(X>15\mid X>20)$, whereas the prose and numeric answer refer to **15 additional** wafers. For total wait $X$, that probability is $P(X>35\mid X>20)=P(X>15)$. Do not create a card from the figure's mislabeled total-wait inequality.
- L4 p. 70's decorative expression is not treated as readable mathematical evidence for a distinct rule. No unresolved extraction ambiguity remains for the formulas used in the cards.
