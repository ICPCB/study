# /// script
# dependencies = ["scipy==1.18.1"]
# ///
"""Recompute solve keys from the numerical inputs printed in each exercise."""

import re
from ast import literal_eval
from collections import Counter
from itertools import product
from math import ceil, comb, exp, factorial, floor, prod, sqrt
from pathlib import Path
from statistics import mean, median, pstdev, pvariance, stdev, variance

from scipy.integrate import quad
from scipy.stats import binom, chi2, expon, f, geom, hypergeom, multinomial, nbinom, norm, poisson, rankdata, t, ttest_1samp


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


def variance_ratio_limit(n, m, v, w, supplied):
    cutoff = f.ppf(0.975, n-1, m-1)
    if abs(supplied - cutoff) > 0.00005:
        raise ValueError(f'incorrect supplied F cutoff: {supplied}; expected {cutoff:.4f}')
    return v / w / cutoff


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
    'given-margin': lambda x,e: (x+e)-(x-e),
    'known-mean-limit': lambda s,n,x,c: norm.interval(c,x,s/sqrt(n))[1],
    'known-one-sided': lambda s,n,x,c: norm.isf(c,x,s/sqrt(n)),
    'grouped-variance': grouped_var,
    'mean-sample-size': lambda s,c,e: ceil((norm.isf((1-c)/2)*s/e)**2),
    'unknown-mean-limit': lambda n,x,s,c: t.interval(c,n-1,x,s/sqrt(n))[0],
    'unknown-bound': lambda x,s,n,c: t.ppf(c,n-1,x,s/sqrt(n)),
    'student-construction': lambda df,z,u: z*sqrt(df/u),
    'student-density': lambda df,x: t.pdf(x,df),
    'chi-square-density': lambda df,x: chi2.pdf(x,df),
    'variance-limit': lambda n,v,c: v/(chi2.interval(c,n-1)[1]/(n-1)),
    'sd-limit': lambda n,v,c: sqrt(v/(chi2.interval(c,n-1)[0]/(n-1))),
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
    'chi-two-p': lambda x,n: 2*min(chi2.cdf(x,n),chi2.sf(x,n)),
    'prop-lower-stat': lambda x,n,p: (x-binom.mean(n,p))/binom.std(n,p),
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
    'variance-ratio-limit': variance_ratio_limit,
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
    'anova-p': lambda a,n,x: f.sf(x,a-1,n-a),
    'expected-mstr': lambda n,a,b,c,v: v+3*n*pvariance((a,b,c))/2,
    'f-from-t': lambda x: x*x,
    'f-density': lambda a,b,x: f.pdf(x,a,b),
    'computational-ss': lambda a,b,c,x,y,z,ss: ss-sum(v*v/n for v,n in zip((x,y,z),(a,b,c))),
}


def main():
    seen = set()
    passed = Counter()
    issues = []
    for path in sorted((Path(__file__).parent/'content').glob('solve-*.tsv')):
        for line in path.read_text(encoding='utf-8').splitlines():
            if not line or line.startswith('#'):
                continue
            section, key, prompt, _, _, _, expected, *_ = line.split('|')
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
            if f'{result:.{decimals}f}' == expected:
                passed[lecture] += 1
            else:
                issues.append(f'{section} {key}: stored {expected}; independently computed {result:.{decimals}f} ({result:.10g})')
    issues.extend(f'Unused solver: {key}' for key in sorted(SOLVERS.keys()-seen))
    for issue in issues:
        print(issue)
    print(f'{sum(passed.values())}/{len(seen)} numeric keys matched: ' + ', '.join(f'L{k}: {v}' for k,v in sorted(passed.items())))
    return bool(issues)


if __name__ == '__main__':
    raise SystemExit(main())
