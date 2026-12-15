#!/usr/bin/env python3
"""Finite exact checks of the kernel, common-period Gram and Möbius transfer.
All quantities are rational except logarithms, represented formally by prime coefficients.
The general identities are proved in the manuscript; these checks are regressions.
"""
from fractions import Fraction as F
from math import gcd, lcm, floor
from collections import defaultdict
import json
A=(0,2,-3,-1,1,3,-2,0); C=(0,-1,4,1,-3,-8,7,0)

def v(u):return max(F(0),min(2*u-1,2-u))
def w(u):return 2*v(2*u)-v(u)
def R(t):
    t=F(t)%4;i=int(2*t);return A[i]*t+C[i]
def mu(n):
    out=1;p=2
    while p*p<=n:
        if n%p==0:
            n//=p;out=-out
            if n%p==0:return 0
        p+=1
    return -out if n>1 else out

def factor(n):
    n=int(n); p=2; out={}
    while p*p<=n:
        while n%p==0:n//=p;out[p]=out.get(p,0)+1
        p+=1
    if n>1:out[n]=out.get(n,0)+1
    return out

def addlog(dst,r,c):
    r=F(r)
    for p,e in factor(r.numerator).items():dst[p]+=c*e
    for p,e in factor(r.denominator).items():dst[p]-=c*e

def norm(d):return {k:v for k,v in d.items() if v}

def gram(m,n):
    L=4*lcm(m,n)
    pts=sorted(set(F(i*m,2) for i in range(2*L//m+1))|set(F(i*n,2) for i in range(2*L//n+1)))
    z=F(0)
    for u,t in zip(pts,pts[1:]):
        r0,r1=R(u/m),R(t/m);s0,s1=R(u/n),R(t/n)
        # exact integral of two linear functions
        z+=(t-u)*(2*r0*s0+r0*s1+r1*s0+2*r1*s1)/6
    return z/L

def gram_formula(m,n):
    g=gcd(m,n); a=m//g; b=n//g; v=a*b; r=0
    while v%2==0:
        v//=2; r+=1
    return (F(7,24),F(-3,4),F(2,3),F(0))[min(r,3)]/(a*a*b*b)

def determinant(M):
    M=[list(map(F,row)) for row in M];d=F(1);n=len(M)
    for j in range(n):
        k=next((k for k in range(j,n) if M[k][j]),None)
        if k is None:return F(0)
        if k!=j:M[j],M[k]=M[k],M[j];d=-d
        p=M[j][j];d*=p
        for k in range(j+1,n):
            q=M[k][j]/p
            for t in range(j+1,n):M[k][t]-=q*M[j][t]
            M[k][j]=0
    return d

def verify():
    counts=defaultdict(int)
    # Exact fractional-part identity and original discrete positive parts.
    for d in range(1,13):
        for num in range(1,97):
            t=F(num,d)
            lhs=sum((w(F(j)/t) for j in range(1,floor(2*t)+1)),F(0))
            assert lhs==-R(t)/t,(t,lhs,-R(t)/t)
            counts['kernel_identity']+=1
    # Both expressions for D(x) as formal linear combinations of prime logarithms.
    for d in range(1,6):
        for num in range(4*d,21*d+1,2):
            x=F(num,d);lhs=defaultdict(F);rhs=defaultdict(F)
            for n in range(2,floor(2*x)+1):
                fac=factor(n)
                if len(fac)==1:
                    p=next(iter(fac));lhs[p]+=w(F(n)/x)
                a=mu(n)*F(n)/x*R(x/n)
                addlog(rhs,F(n)/x,a)
            addlog(rhs,x,-R(x)/x)
            assert norm(lhs)==norm(rhs),(x,norm(lhs),norm(rhs))
            counts['mobius_transfer']+=1
    # Exact common-period integrals; verify bound, diagonal, and scaling.
    G={}
    for m in range(2,25):
        for n in range(m,25):
            q=gram(m,n);G[m,n]=G[n,m]=q;g=gcd(m,n)
            assert abs(q)<=F(80,9*(m//g)**2*(n//g)**2)
            assert q==gram(m//g,n//g)
            if m==n:assert q==F(7,24)
            counts['gram_entries']+=1
            assert q==gram_formula(m,n),(m,n,q,gram_formula(m,n))
            counts['exact_gram_formula']+=1
    for k in range(2,13):
        assert determinant([[G[m,n] for n in range(2,k+1)]for m in range(2,k+1)])>=0
        counts['gram_leading_principal_minor']+=1
    for N in range(2,25):
        assert sum(abs(G[m,n]) for m in range(2,N+1) for n in range(2,N+1))<=F(320,9)*N # zeta(2)<2
        counts['gram_absolute_sum']+=1
    # Additional exact integrals on a family covering all 2-adic cases.
    for a in range(1,19):
        for b in range(1,19):
            if gcd(a,b)==1:
                assert gram(a,b)==gram_formula(a,b)
                counts['coprime_gram_formula']+=1
    # Exact spectrum on full squarefree divisor cubes. Verify every Walsh
    # eigenvector coordinate; test matrix built independently from the ratio formula.
    for primes in [(2,), (2,3), (2,3,5), (2,3,5,7), (2,3,5,7,11)]:
        N=1<<len(primes); divs=[]
        for u in range(N):
            d=1
            for i,p in enumerate(primes):
                if (u>>i)&1:d*=p
            divs.append(d)
        M=[[gram_formula(m,n) for n in divs]for m in divs]
        rs=[F(-9,14) if p==2 else F(1,p*p) for p in primes]
        for v in range(N):
            vec=[(-1)**((u&v).bit_count()) for u in range(N)]
            eig=F(7,24)
            for i,r in enumerate(rs):eig*=1+(-1)**((v>>i)&1)*r
            assert eig>0
            for i in range(N):
                assert sum(M[i][j]*vec[j] for j in range(N))==eig*vec[i]
                counts['tensor_eigenvector_coordinates']+=1
        if len(primes)<=3:
            for m in divs:
                for n in divs:
                    assert gram(m,n)==gram_formula(m,n)
                    counts['tensor_independent_integrals']+=1
    return {'status':'passed','cases':dict(counts),'total':sum(counts.values()),'scope':'Finite rational regression checks only; not a proof of general theorems or a Lean kernel check.'}
if __name__=='__main__':print(json.dumps(verify(),indent=2))
