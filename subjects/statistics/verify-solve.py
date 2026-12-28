# /// script
# dependencies = ["scipy==1.18.1"]
# ///
"""Recompute solve keys from the numerical inputs printed in each exercise."""

import json
import re
import sys
from ast import literal_eval
from collections import Counter
from itertools import product
from math import ceil, comb, exp, factorial, floor, prod, sqrt
from pathlib import Path
from statistics import mean, median, pstdev, pvariance, stdev, variance

from scipy.integrate import quad
from scipy.optimize import minimize_scalar
from scipy.stats import binom, chi2, expon, f, geom, hypergeom, multinomial, nbinom, norm, poisson, powerlaw, rankdata, t, ttest_1samp


def upper_fence(low, high):
    return high + 1.5 * (high - low)


def grouped_var(a, b, c, d, e, f, i, j, k):
    return variance(x for x, count in [((a+b)/2, i), ((c+d)/2, j), ((e+f)/2, k)] for _ in range(count))


def bracket(stat, df, cutoffs, tails, alternative):
    for cutoff, tail in zip(cutoffs, tails, strict=True):
        if abs(t.isf(tail, df) - cutoff) > 0.00051:
            raise ValueError(f'incorrect t-table entry: {df=}, {cutoff=}, {tail=}')
    bounds = [2*p for p in tails] if alternative == 'two' else sorted(tails + [1-p for p in tails])
    p = 2*t.sf(abs(stat), df) if alternative == 'two' else t.cdf(stat, df) if alternative == 'less' else t.sf(stat, df)
    return max(q for q in bounds if q < p), min(q for q in bounds if q > p)


def pooled_sd(n, m, v, w):
    return sqrt(((n-1)*v + (m-1)*w) / (n+m-2))


def rank_sum(*values):
    return sum(rankdata(values)[:3])


def checked_cutoff(distribution, tail, supplied, *df):
    cutoff = distribution.isf(tail, *df)
    if abs(supplied - cutoff) > 0.00005:
        raise ValueError(f'incorrect supplied cutoff: {supplied}; expected {cutoff:.4f}')
    return cutoff


def chi_bracket(stat, df, a, b, p, q, two_sided=False):
    checked_cutoff(chi2, p, a, df)
    checked_cutoff(chi2, q, b, df)
    observed = chi2.cdf(stat, df)
    if not 1-p < observed < 1-q or (two_sided and observed >= 0.5):
        raise ValueError('supplied chi-square entries do not bound the smaller/left tail')
    return 2*(1-q) if two_sided else 1-p


def anova_bracket(groups, total, stat, a, b, p, q):
    df = (groups-1, total-groups)
    checked_cutoff(f, p, a, *df)
    checked_cutoff(f, q, b, *df)
    if not q < f.sf(stat, *df) < p:
        raise ValueError('supplied F entries do not bound the P-value')
    return p


def power_mle(*xs):
    return minimize_scalar(lambda shape: -sum(powerlaw.logpdf(xs, shape)),
                           bounds=(0.01, 100), method='bounded').x


# Each function accepts only visible exercise inputs, in reading order. The UI
# answer and worked explanation are never passed to these calculations.
SOLVERS = {
    'quartile': lambda *xs: median(xs[len(xs)//2+1:]),
    'lower-fence': lambda a,b: 2.5*a-1.5*b,
    'whisker': lambda a,b,*xs: max(x for x in xs if x <= upper_fence(a,b)),
    'outlier-count': lambda a,_,b,*xs: sum(abs(x-(a+b)/2) > 2*(b-a) for x in xs),
    'equally-likely': lambda n,d: sum(x%d == 0 for x in range(1,n+1))/n,
    'product-rule': lambda *ns: len(list(product(*(range(n) for n in ns)))),
    'permutation': lambda r,n: prod(range(n-r+1,n+1)),
    'combination': lambda r,n: comb(n,r),
    'multinomial-arrangements': lambda *counts: factorial(sum(counts))/prod(map(factorial,counts)),
    'complement': lambda *ps: 1-sum(ps),
    'union-three': lambda *ps: 1-prod(1-p for p in ps),
    'conditional': lambda _n,a,both: both/a,
    'chain': lambda g,d: hypergeom.pmf(2,g+d,d,2),
    'total-probability': lambda p,a,b: b+p*(a-b),
    'independence': lambda a,b: a+b-2*a*b,
    'bayes': lambda p,b,r: 1/(1+(1-p)*r/(p*b)),
    'pmf-missing': lambda *ps: 1-sum(ps),
    'cdf-jump': lambda a,k,b,fa,fk,fb: fk-fa if a+1 == k else float('nan'),
    'mean-transform': lambda a,b,c,p,q,r,g,l: sum((g*x-l)*w for x,w in zip((a,b,c),(p,q,r))),
    'variance-transform': lambda a,b,c: pvariance((3*a+c,3*b+c)),
    'discrete-uniform': lambda a,b: pvariance(range(a,b+1)),
    'binomial-mass': lambda p,n,k: binom.pmf(k,n,p),
    'binomial-tail': lambda p,n: binom.sf(0,n,1-p),
    'binomial-reverse': lambda n,e: binom.var(n,e/n),
    'geometric': lambda p,k: geom.pmf(k,p),
    'negative-binomial': lambda p,r,k: nbinom.pmf(k-r,r,p),
    'hypergeometric': lambda n,m,d,k: hypergeom.pmf(k,n,m,d),
    'finite-count': lambda n,m,d: hypergeom.var(n,m,d),
    'poisson-window': lambda rate,k,mins: poisson.pmf(k,rate*mins/60),
    'poisson-approximation': lambda n,p,k: poisson.cdf(k,n*p),
    'pdf-normalize': lambda b: 1/quad(lambda x:x*x,0,b)[0],
    'cdf-interval': lambda b,l,u: quad(lambda x:3*x*x/b**3,l,u)[0],
    'cdf-inverse': lambda b,p: b*sqrt(p),
    'continuous-function-mean': lambda b: quad(lambda x:x*x*(2*x/b**2),0,b)[0],
    'continuous-variance': lambda b: quad(lambda x:(x-3*b/4)**2*(3*x*x/b**3),0,b)[0],
    'uniform-interval': lambda a,b,u,l: (u-l)/(b-a),
    'uniform-variance': lambda a,b: (b-a)**2/12,
    'normal-density': lambda m,s,x: norm.pdf(x,loc=m,scale=s),
    'normal-interval': lambda m,s,l,u: norm.cdf(u,m,s)-norm.cdf(l,m,s),
    'normal-quantile': lambda m,s,p: norm.isf(p,m,s),
    'empirical-rule': lambda m,s,l,u: {1:32,2:5,3:0.3}[(u-l)/(2*s)] if m == (l+u)/2 else float('nan'),
    'local-normal': lambda n,p,k: norm.pdf(k,n*p,sqrt(binom.var(n,p))),
    'binomial-correction': lambda n,p,k: norm.cdf(k+0.5,binom.mean(n,p),binom.std(n,p)),
    'poisson-correction': lambda m,k: norm.sf(k-0.5,m,poisson.std(m)),
    'exponential-rate': lambda r,h: expon.cdf(h,scale=1/r),
    'memoryless-quantile': lambda m,age: expon.isf(0.5*expon.sf(age,scale=m),scale=m)-age,
    'joint-pmf': lambda _,b,c,d: b+c,
    'joint-triangle': lambda b: 1/quad(lambda x:quad(lambda y:1,0,x)[0],0,b)[0],
    'discrete-marginal': lambda *ps: sum(ps[1::3]),
    'continuous-marginal': lambda b,y: quad(lambda x:2/b**2,y,b)[0],
    'conditional-pmf': lambda *ps: sum(i*p for i,p in enumerate(ps,1))/sum(ps),
    'conditional-density': lambda b,x: quad(lambda y: y*(2/b**2),0,x)[0]/quad(lambda y:2/b**2,0,x)[0],
    'independent-cell': lambda a,b: a-a*b,
    'covariance': lambda a,b,c,d: a*d-b*c,
    'correlation-noise': lambda a,b: sqrt(a/(a+b)),
    'multinomial': lambda n,p,q,r,i,j,k: multinomial.pmf((i,j,k),n,(p,q,r)),
    'bivariate-normal': lambda r,p: p if r == 0 else float('nan'),
    'representative': lambda n,k: comb(2*n-1,k-1)/comb(2*n,k),
    'sample-variance': lambda *xs: variance(xs),
    'finite-population': lambda *xs: pvariance(xs),
    'clt-mean': lambda m,s,n,x: norm.cdf(x,m,s/sqrt(n)),
    'clt-total': lambda m,s,n,x: norm.sf(x,n*m,sqrt(n*s*s)),
    'clt-reverse': lambda m,s,n,z: m+s*z/sqrt(n),
    'difference-of-means': lambda a,b,s,r,n,m: norm.cdf(0,a-b,sqrt(s*s/n+r*r/m)),
    'proportion-scale': lambda p,n: binom.std(n,p)/n,
    'bias': lambda s,n: -s/n,
    'linear-estimator': lambda v,w,a,b: sqrt((a*sqrt(v))**2+(b*sqrt(w))**2),
    'bootstrap-se': lambda *xs: stdev(xs),
    'squared-mean': lambda n,m,v: m*m-v/n,
    'bernoulli-mle': lambda x,n: mean([1]*x+[0]*(n-x)),
    'poisson-mle': lambda *xs: mean(xs),
    'grouped-mle': lambda a,b,c,d,w,x,y,z: sqrt(mean([a]*w+[b]*x+[c]*y+[d]*z)/(w+x+y+z)),
    'exponential-invariance': lambda *xs: expon.sf(xs[-1],scale=mean(xs[:-1])),
    'censored-mle': lambda a,b,c,d,e: 3/(a+b+c+d+e),
    'normal-mle': lambda *xs: pstdev(xs)**2,
    'uniform-boundary': lambda *xs: max(xs),
    'fisher-information': lambda r,n: r/sqrt(n),
    'power-mle': power_mle,
    'given-margin': lambda x,e: (x+e)-(x-e),
    'known-mean-limit': lambda s,n,x,c: norm.interval(c,x,s/sqrt(n))[1],
    'known-one-sided': lambda s,n,x,c: norm.isf(c,x,s/sqrt(n)),
    'grouped-variance': grouped_var,
    'mean-sample-size': lambda s,c,e: ceil((norm.isf((1-c)/2)*s/e)**2),
    'unknown-mean-limit': lambda n,x,s,c: t.interval(c,n-1,x,s/sqrt(n))[0],
    'unknown-bound': lambda x,s,n,c: t.ppf(c,n-1,x,s/sqrt(n)),
    'variance-limit': lambda n,v,c: v/(chi2.interval(c,n-1)[1]/(n-1)),
    'sd-limit': lambda n,v,c,q: sqrt((n-1)*v/checked_cutoff(chi2,(1+c)/2,q,n-1)),
    'wald-limit': lambda x,n,c: norm.interval(c,x/n,sqrt(x*(n-x)/n**3))[0],
    'plus-four': lambda n,x,z: (x+2)/(n+4)+z*binom.std(n+4,(x+2)/(n+4))/(n+4),
    'wilson-center': lambda x,n,z: (x/n+z*z/(2*n))/(1+z*z/n),
    'capture-invert': lambda m,l,u: max(m/l,m/u),
    'reverse-confidence': lambda e,s,n: norm.cdf(e,scale=s/sqrt(n))-norm.cdf(-e,scale=s/sqrt(n)),
    'conservative-size': lambda e,c: ceil((norm.isf((1-c)/2)*0.5/e)**2),
    'finite-margin': lambda n,N,s,z: z*sqrt(s*s*(1/n-1/N)*N/(N-1)),
    'decision-risk': lambda a,b: 1-b,
    'decision-ci': lambda c,l,u,h: int(not l <= h <= u),
    'z-upper-cutoff': lambda m,n,s,a: norm.isf(a,m,s/sqrt(n)),
    'z-lower-p': lambda s,n,x,h: norm.cdf(x,h,s/sqrt(n)),
    'z-two-p': lambda m,s,n,x: 2*norm.sf(abs(x-m),scale=s/sqrt(n)),
    'z-beta': lambda s,n,x,m: norm.cdf(x,m,s/sqrt(n)),
    'z-two-beta': lambda l,u,m,s: norm.cdf(u,m,s)-norm.cdf(l,m,s),
    'z-plan-power': lambda s,a,p,d: ceil(((norm.isf(a/2)-norm.isf(p))*s/d)**2),
    't-statistic': lambda n,x,s,h: (x-h)*sqrt(n)/s,
    't-upper-bracket': lambda x,n,a,b,c,p,q,r: bracket(x,n,[a,b,c],[p,q,r],'greater')[0],
    't-wrong-direction-bracket': lambda x,n,a,b,p,q: bracket(x,n,[a,b],[p,q],'less')[0],
    't-negative-bracket': lambda x,n,a,b,p,q: bracket(x,n,[a,b],[p,q],'less')[1],
    't-two-bracket': lambda x,n,a,b,p,q: bracket(x,n,[a,b],[p,q],'two')[1],
    'chi-upper-stat': lambda n,s,v,_c: (n-1)*s/v,
    'chi-lower-critical': lambda n,a: chi2.ppf(a,n-1),
    'chi-two-bracket': lambda *args: chi_bracket(*args, two_sided=True),
    'chi-lower-bracket': chi_bracket,
    'prop-lower-stat': lambda x,n,p: (x-binom.mean(n,p))/binom.std(n,p),
    'prop-upper-p': lambda x,n,p: norm.sf(x,binom.mean(n,p),binom.std(n,p)),
    'prop-upper-count': lambda n,p,a: floor(norm.isf(a,n*p,binom.std(n,p)))+1,
    'roadmap': lambda n,a: t.isf(a/2,n-1),
    'known-diff-test': lambda s,r,n,m,a,b: (a-b)/sqrt(s*s/n+r*r/m),
    'known-diff-bound': lambda d,n,m,s,r,c: norm.isf(c,d,sqrt(s*s/n+r*r/m)),
    'pooled-variance': lambda v,w,n,m: pooled_sd(n,m,v,w)**2,
    'pooled-t': lambda n,m,a,b,s,r,h: (a-b-h)/(pooled_sd(n,m,s*s,r*r)*sqrt(1/n+1/m)),
    'pooled-ci': lambda n,m,a,b,s,c: t.interval(c,n+m-2,a-b,s*sqrt(1/n+1/m))[1],
    'welch-df': lambda n,m,v,w: (v/n+w/m)**2/((v/n)**2/(n-1)+(w/m)**2/(m-1)),
    'welch-ci': lambda n,m,a,b,v,w,q: a-b-q*sqrt(v/n+w/m),
    'variance-ratio': lambda n,m,v,w: v/w,
    'variance-ratio-limit': lambda n,m,v,w,q: v/w/checked_cutoff(f,.025,q,n-1,m-1),
    'paired-raw': lambda *xs: ttest_1samp([a-b for a,b in zip(xs[:5],xs[5:],strict=True)],0).statistic,
    'paired-ci': lambda n,d,s,c: t.interval(c,n-1,d,s/sqrt(n))[1],
    'rank-sum': rank_sum,
    'rank-normal': lambda n,m,w: (w-n*mean(range(1,n+m+1)))/sqrt(n*m*(n+m+1)/12),
    'two-prop-test': lambda a,n,b,m: (a/n-b/m)/sqrt(((a+b)/(n+m))*(1-(a+b)/(n+m))*(1/n+1/m)),
    'two-prop-ci': lambda a,n,b,m,c: norm.interval(c,a/n-b/m,sqrt(a*(n-a)/n**3+b*(m-b)/m**3))[0],
    'linear-mean': lambda b,s,x: b+s*x,
    'centered-cross': lambda n,x,y,xy: xy-n*(x/n)*(y/n),
    'fit-intercept': lambda x,y,xx,xy: y-x*xy/xx,
    'residual': lambda b,s,x,y: y-(b+s*x),
    'residual-variance': lambda n,xx,xy,yy: (1-xy**2/(xx*yy))*yy/(n-2),
    'slope-variance': lambda xx,v: v/xx,
    'coefficient-covariance': lambda x,xx,v: -(v/xx)*x,
    'regression-log-likelihood': lambda a,b,v: norm.logpdf(sqrt(b),scale=sqrt(v))-norm.logpdf(sqrt(a),scale=sqrt(v)),
    'residual-pivot': lambda n,m,v: (m/v)*(n-2),
    'slope-test': lambda n,b,xx,m,h: (b-h)*sqrt(xx/m),
    'slope-ci': lambda n,b,m,xx,c: t.interval(c,n-2,b,sqrt(m/xx))[1],
    'coefficient-ci': lambda n,b,x,xx,m,c: t.interval(c,n-2,b,sqrt(m*(1/n+x*x/xx)))[0],
    'regression-f': lambda n,r,e: r/e*(n-2),
    'mean-response-ci': lambda n,x,xx,m,y,x0,c: t.interval(c,n-2,y,sqrt(m/n+m*(x0-x)**2/xx))[0],
    'individual-prediction': lambda n,m,y,c: t.interval(c,n-2,y,sqrt(m/n+m))[1],
    'r-squared': lambda total,err: (total-err)/total,
    'pearson': lambda xx,yy,xy: xy/sqrt(xx*yy),
    'correlation-test': lambda n,r: r/sqrt((1-r*r)/(n-2)),
    'multiple-pairs': lambda n,p: binom.sf(0,comb(n,2),p),
    'anova-design': lambda n,a: (n-1)*a,
    'effects-model': lambda *means: means[-1]-mean(means),
    'weighted-grand': lambda a,b,c,x,y,z: mean([x]*a+[y]*b+[z]*c),
    'treatment-ss': lambda a,b,c,x,y,z: (a+b+c)*pvariance([x]*a+[y]*b+[z]*c),
    'within-ss': lambda a,b,c,x,y,z: sum(n*v for n,v in zip((a-1,b-1,c-1),(x,y,z))),
    'anova-f': lambda n,tr,total: (tr/2)/((total-tr)/(n-3)),
    'anova-bracket': anova_bracket,
    'expected-mstr': lambda n,a,b,c,v: v+3*n*pvariance((a,b,c))/2,
    'f-from-t': lambda x: x*x,
    'anova-table': lambda total,err,d,df: (total-err)*(df-d)/(err*d),
    'computational-ss': lambda a,b,c,x,y,z,ss: ss-sum(v*v/n for v,n in zip((x,y,z),(a,b,c))),
}


def table_phi(z):
    # Exam normal table: round the standardized statistic before reading Phi.
    # Beyond the table, these deck examples use tails negligible at four places.
    return round(float(norm.cdf(round(float(z), 2))), 4)


def critical(distribution, tail, *df):
    # The booklet prints common z critical values and other critical rows to four places.
    return round(float(distribution.isf(tail, *df)), 4)


def mean_ci(center, scale, alpha, df=None):
    margin = (critical(norm, alpha) if df is None else critical(t, alpha, df))*scale
    return center-margin, center+margin


TABLE_SOLVERS = {
    'normal-interval': lambda m,s,l,u: table_phi((u-m)/s)-table_phi((l-m)/s),
    'normal-quantile': lambda m,s,p: m+s*round(float(norm.isf(p)),2),
    'binomial-correction': lambda n,p,k: table_phi((k+.5-n*p)/sqrt(n*p*(1-p))),
    'poisson-correction': lambda m,k: 1-table_phi((k-.5-m)/sqrt(m)),
    'clt-mean': lambda m,s,n,x: table_phi((x-m)*sqrt(n)/s),
    'clt-total': lambda m,s,n,x: 1-table_phi((x-n*m)/(s*sqrt(n))),
    'difference-of-means': lambda a,b,s,r,n,m: table_phi((b-a)/sqrt(s*s/n+r*r/m)),
    'known-mean-limit': lambda s,n,x,c: mean_ci(x,s/sqrt(n),(1-c)/2)[1],
    'known-one-sided': lambda s,n,x,c: mean_ci(x,s/sqrt(n),1-c)[0],
    'mean-sample-size': lambda s,c,e: ceil((critical(norm,(1-c)/2)*s/e)**2),
    'unknown-mean-limit': lambda n,x,s,c: mean_ci(x,s/sqrt(n),(1-c)/2,n-1)[0],
    'unknown-bound': lambda x,s,n,c: mean_ci(x,s/sqrt(n),1-c,n-1)[1],
    'variance-limit': lambda n,v,c: (n-1)*v/critical(chi2,(1-c)/2,n-1),
    'sd-limit': lambda n,v,c,q: sqrt((n-1)*v/q),
    'wald-limit': lambda x,n,c: mean_ci(x/n,sqrt((x/n)*(1-x/n)/n),(1-c)/2)[0],
    'reverse-confidence': lambda e,s,n: 2*table_phi(e*sqrt(n)/s)-1,
    'conservative-size': lambda e,c: ceil((critical(norm,(1-c)/2)*.5/e)**2),
    'z-upper-cutoff': lambda m,n,s,a: mean_ci(m,s/sqrt(n),a)[1],
    'z-lower-p': lambda s,n,x,h: table_phi((x-h)*sqrt(n)/s),
    'z-two-p': lambda m,s,n,x: 2*(1-table_phi(abs(x-m)*sqrt(n)/s)),
    'z-beta': lambda s,n,x,m: table_phi((x-m)*sqrt(n)/s),
    'z-two-beta': lambda l,u,m,s: table_phi((u-m)/s)-table_phi((l-m)/s),
    'z-plan-power': lambda s,a,p,d: ceil(((critical(norm,a/2)+critical(norm,1-p))*s/d)**2),
    'chi-lower-critical': lambda n,a: critical(chi2,1-a,n-1),
    'prop-upper-p': lambda x,n,p: 1-table_phi((x/n-p)/sqrt(p*(1-p)/n)),
    'prop-upper-count': lambda n,p,a: floor(mean_ci(n*p,sqrt(n*p*(1-p)),a)[1])+1,
    'roadmap': lambda n,a: critical(t,a/2,n-1),
    'known-diff-bound': lambda d,n,m,s,r,c: mean_ci(d,sqrt(s*s/n+r*r/m),1-c)[0],
    'pooled-ci': lambda n,m,a,b,s,c: mean_ci(a-b,s*sqrt(1/n+1/m),(1-c)/2,n+m-2)[1],
    'variance-ratio-limit': lambda n,m,v,w,q: v/w/q,
    'paired-ci': lambda n,d,s,c: mean_ci(d,s/sqrt(n),(1-c)/2,n-1)[1],
    'two-prop-ci': lambda a,n,b,m,c: mean_ci(a/n-b/m,sqrt((a/n)*(1-a/n)/n+(b/m)*(1-b/m)/m),(1-c)/2)[0],
    'slope-ci': lambda n,b,m,xx,c: mean_ci(b,sqrt(m/xx),(1-c)/2,n-2)[1],
    'coefficient-ci': lambda n,b,x,xx,m,c: mean_ci(b,sqrt(m*(1/n+x*x/xx)),(1-c)/2,n-2)[0],
    'mean-response-ci': lambda n,x,xx,m,y,x0,c: mean_ci(y,sqrt(m*(1/n+(x0-x)**2/xx)),(1-c)/2,n-2)[0],
    'individual-prediction': lambda n,m,y,c: mean_ci(y,sqrt(m*(1+1/n)),(1-c)/2,n-2)[1],
}


def main(propose=False):
    seen = set()
    passed = Counter()
    issues = []
    proposals = {}
    table_checked = 0
    for path in sorted((Path(__file__).parent/'content').glob('solve-*.tsv')):
        for line in path.read_text(encoding='utf-8').splitlines():
            if not line or line.startswith('#'):
                continue
            section, key, prompt, _, _, _, expected, _, _, *grading = line.split('|')
            lecture = int(section[1:3])
            if key in seen:
                issues.append(f'{section} {key}: duplicate verification key')
            seen.add(key)
            inputs = literal_eval('['+','.join(re.findall(r'\[\[(.*?)\]\]',prompt))+']')
            try:
                result = SOLVERS[key](*inputs)
            except (KeyError, TypeError, ValueError) as error:
                issues.append(f'{section} {key}: {error}')
                continue
            decimals = len(expected.partition('.')[2])
            exact = f'{result:.{decimals}f}'
            table = None
            if key in TABLE_SOLVERS:
                table_checked += 1
                rounded = TABLE_SOLVERS[key](*inputs)
                table = f'{rounded:.{decimals}f}'
                if table == exact:
                    table = None
                elif not decimals:
                    issues.append(f'{section} {key}: table work changes exact integer answer to {table}')
            if propose:
                proposals[key] = [exact, table]
                continue
            if exact == expected:
                passed[lecture] += 1
            else:
                issues.append(f'{section} {key}: stored {expected}; independently computed {exact} ({result:.10g})')
            grading_key = 'exact' if key.endswith('-bracket') else table
            if grading != ([grading_key] if grading_key else []):
                issues.append(f'{section} {key}: stored grading {grading}; independently computed {grading_key}')
    issues.extend(f'Unused solver: {key}' for key in sorted(SOLVERS.keys()-seen))
    if propose and not issues:
        print(json.dumps(proposals))
        return False
    for issue in issues:
        print(issue)
    print(f'{sum(passed.values())}/{len(seen)} numeric keys matched; {table_checked} table routes recomputed: ' + ', '.join(f'L{k}: {v}' for k,v in sorted(passed.items())))
    return bool(issues)


if __name__ == '__main__':
    raise SystemExit(main(propose=sys.argv[1:] == ['--propose']))
