"""Exact rational regression for proofs; floating-point crossover diagnostics separately.
Python 3, numpy; no external data. Counts are assertions, not independent theorems.
"""
from fractions import Fraction as F
from random import Random
from collections import Counter
from pathlib import Path
import json, math, csv, sys
import numpy as np
P=Path(__file__).parent; rng=Random(20261215); checks=Counter()
def check(k,x):
    assert x,k
    checks[k]+=1

def z(): return (F(rng.randint(-9,9),5),F(rng.randint(-9,9),7))
def add(a,b): return tuple(x+y for x,y in zip(a,b))
def sub(a,b): return tuple(x-y for x,y in zip(a,b))
def mul(a,b): return tuple(a*x for x in b)
def n2(a): return sum(x*x for x in a)
def dot(a,b): return sum(x*y for x,y in zip(a,b))
# Arbitrary rational, unequal costs (square-root ratios rational).
for it in range(240):
    n=1+it%7; r=F(1+it%5,3); c0=F(1+it%4); h=[F(rng.randint(1,9),3) for _ in range(n)]
    a=[F(1)+F(rng.randint(1,20),7) for _ in h]; c=[c0*t*t for t in h]
    Q=F(rng.randint(1,100),11)
    # Find piecewise-linear threshold by sorted active set.
    zz=None
    for j in range(1,n+1):
        order=sorted(range(n),key=lambda i:h[i]); I=order[:j]
        x=(r*Q/c0+sum((1+h[i])*h[i]/a[i] for i in I))/sum((1+h[i])/a[i] for i in I)
        if x>=h[I[-1]] and (j==n or x<=h[order[j]]): zz=x;break
    assert zz is not None; zt=zz
    q=[max(F(0),zt/hi-1)/(r*ai) for ai,hi in zip(a,h)]
    g=sum(max(F(0),zt-hi)/ai for hi,ai in zip(h,a)); q0=g/r
    T=sum(r*qi/(1+ai*r*qi) for qi,ai in zip(q,a)); G=g*T/(g+T)
    check('cost_budget',c0*q0+sum(ci*qi for ci,qi in zip(c,q))==Q)
    check('ratio_and_value',g==zt*T and G==g/(1+zt))
    # KKT for concave G.
    mu=r*(T/(g+T))**2/c0
    for ai,qi,ci in zip(a,q,c):
        grad=r*(g/(g+T))**2/(1+ai*r*qi)**2/ci
        check('allocation_KKT',grad==mu if qi else grad<=mu)
    for _ in range(3):
        v=[F(rng.randint(1,20)) for i in range(n+1)]; sm=sum(v)
        p0=Q*v[0]/(sm*c0); pp=[Q*vj/(sm*cj) for vj,cj in zip(v[1:],c)]
        t=sum(r*p/(1+ai*r*p) for p,ai in zip(pp,a)); gg=r*p0
        check('allocation_competitor',gg*t/(gg+t)<=G)
    # Sharp noise gain cost minimizer; c0, cj may differ.
    w=[F(rng.randint(1,20),4) for _ in h]; gamma=sum(wi*c0*(1+hi)**2 for wi,hi in zip(w,h))/Q
    pp=[wi/gamma*(1+1/hi) for wi,hi in zip(w,h)]
    p0=sum(wi*(1+hi) for wi,hi in zip(w,h))/gamma
    check('gain_budget',c0*p0+sum(ci*pi for ci,pi in zip(c,pp))==Q)
    check('gain_root',sum(wi/(gamma-wi/pi) for wi,pi in zip(w,pp))==p0)
    # AM-GM gap and alternate allocations (cost at target gain).
    for wi,hi in zip(w,h):
        v=F(rng.randint(1,50),7)
        xx=1+v
        check('gain_AMGM',c0*hi**2*xx+c0*xx/(xx-1)>=c0*(hi+1)**2)
# Fixed real self-conjugate coordinates. Each pair is one unrestricted complex coordinate.
for it in range(160):
    b=F(rng.randint(-8,8),4); n=1+it%6
    a=[F(rng.randint(1,10),3) for _ in range(n)]; d=[F(2)]*n
    q=[F(rng.randint(1,9),3) for _ in range(n)]; y=[z() for _ in range(n)]
    sig=1 if it%2 else -1; mu=max(a)/2+1; nu=F(1+it%4,2)
    gs=[mu*di+nu*qi-sig*ai for ai,di,qi in zip(a,d,q)]
    ls=[sub(mul(nu*qi,yi),(sig*ai*b,F(0))) for ai,qi,yi in zip(a,q,y)]
    x=[mul(1/gi,li) for gi,li in zip(gs,ls)]
    E=sum(di*n2(xi) for di,xi in zip(d,x)); D=sum(qi*n2(sub(xi,yi)) for qi,xi,yi in zip(q,x,y))
    p=lambda v:sum(ai*n2(sub(vi,(b,F(0)))) for ai,vi in zip(a,v))
    U=mu*E+nu*D+sum(sig*ai*b*b-nu*qi*n2(yi)+n2(li)/gi for ai,qi,yi,li,gi in zip(a,q,y,ls,gs))
    check('slice_dual_attainment',U==sig*p(x))
    for _ in range(4):
        v=[z() for _ in a]
        e=sum(di*n2(vi) for di,vi in zip(d,v)); no=sum(qi*n2(sub(vi,yi)) for qi,vi,yi in zip(q,v,y))
        check('slice_square_identity',U-sig*p(v)-mu*(E-e)-nu*(D-no)==sum(gi*n2(sub(vi,xi)) for gi,vi,xi in zip(gs,v,x)))
    # Asymmetric observed conjugate pairs are aggregated by weighted averaging.
    for _ in range(2):
        q1,q2=F(rng.randint(1,7)),F(rng.randint(1,7));y1,y2=z(),z(); zz=z()
        # y2 is already conjugated into the pair's orientation.
        yy=mul(1/(q1+q2),add(mul(q1,y1),mul(q2,y2)))
        k=q1*n2(sub(y1,yy))+q2*n2(sub(y2,yy))
        check('pair_aggregation',q1*n2(sub(zz,y1))+q2*n2(sub(zz,y2))==(q1+q2)*n2(sub(zz,yy))+k)
# Strict full-complex versus real gap: n=1, eta=w=1, q=(2,1/2), y=(1,2), E=D=6.
x=[(F(1),F(1)),(F(0),F(-2))]
check('complex_gap_witness',sum(map(n2,x))==6 and 2*n2(sub(x[0],(F(1),F(0))))+F(1,2)*n2(sub(x[1],(F(2),F(0))))==6 and n2(sub(x[1],x[0]))==10)
# For real x=(u,v), E+N-p=2*(u+v/2-1)^2+2; equality then u=1+s,v=-2s.
for _ in range(80):
    u,v=F(rng.randint(-9,9),4),F(rng.randint(-9,9),4)
    check('real_gap_identity',u*u+v*v+2*(u-1)**2+F(1,2)*(v-2)**2-(v-u)**2==2*(u+v/2-1)**2+2)
# Equality would require 5s²+2s-5=0 and s²+s-1=0; subtraction gives -3s=0, impossible.
check('gap_incompatible_polynomials',F(5)*(-1)-(-5)==0 and F(2)-5==-3 and -1!=0)
# Numerical phase-transition examples; sorted pairs via prefix/suffix, no exact trig certification here.
def mincount(M,tau,g,eta=1.,r=1.,lam=math.pi**2/2):
    j=np.arange(1,M); d=np.minimum(j,M-j); ws=1/(4*np.sin(np.pi*d/M)**2); ws=np.sort(ws)[::-1]; v=ws/tau
    k=int(np.count_nonzero(v>=1)); U=np.zeros(M); T=np.zeros(M);U[k:M-1]=np.cumsum((v[k:]/(1-v[k:]))[::-1])[::-1]
    T[1:]=np.cumsum(1/(1+1/r+1/(lam*v)))
    l=k; h=M-1
    while l<h:
        m=(l+h)//2; G=g*T[m]/(g+T[m]) if g>0 else 0
        if U[m]<=eta+G:h=m
        else:l=m+1
    assert U[l]<=eta+(g*T[l]/(g+T[l]) if g else 0)+1e-10
    if l>k:assert U[l-1]>eta+(g*T[l-1]/(g+T[l-1]) if g else 0)
    return l
rows=[]
for M in [4096,16384,65536,262144,1048576]:
    for name,exponent in [('dense limit',.7),('fixed fraction',1.),('sparse quadratic',1.25)]:
        tau=M**exponent;g=1.;eta=1.;K=M/math.sqrt(tau);a=(eta+g)*tau/M
        m=mincount(M,tau,g,eta)
        pred=(2/math.pi)*math.atan(1/(2*math.pi*a))*M if exponent<=1 else K*K/(math.pi**2*(eta+g))
        rows.append(dict(regime=name,M=M,tau=tau,K=K,eta=eta,g=g,a=a,count=m,prediction=pred,ratio=m/pred,fraction=m/M))
    tau=M**1.1;K=M/math.sqrt(tau);g=K**.35;eta=1.;m=mincount(M,tau,g,eta);pred=K*K/(math.pi**2*(eta+g))
    rows.append(dict(regime='intermediate reference',M=M,tau=tau,K=K,eta=eta,g=g,a=(eta+g)*tau/M,count=m,prediction=pred,ratio=m/pred,fraction=m/M))
with (P/'crossover_diagnostics.csv').open('w',newline='') as f:
    wr=csv.DictWriter(f,fieldnames=list(rows[0]));wr.writeheader();wr.writerows(rows)
res=dict(status='PASS',seed=20261215,exact_assertions=sum(checks.values()),groups=checks,numeric_cases=len(rows),python=sys.version.split()[0],numpy=np.__version__,limitations='Numerical crossover diagnostics are float64; all other assertions are exact rational. Not a proof of an asymptotic or RH.')
(P/'extension_verification.json').write_text(json.dumps(res,indent=2)+'\n'); print(json.dumps(res,indent=2));print('\n',*[str(x) for x in rows[-4:]],sep='\n')
