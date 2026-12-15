"""Exact rational checks of the joint-budget certificates in the manuscript.
No floating-point operations are used in the asserted identities.
"""
from fractions import Fraction as F
from random import Random
from pathlib import Path
import json, sys

rng=Random(20261215)
counts={}
def check(name,condition):
    assert condition, name
    counts[name]=counts.get(name,0)+1

def add(x,y): return (x[0]+y[0],x[1]+y[1])
def sub(x,y): return (x[0]-y[0],x[1]-y[1])
def mul(a,x): return (a*x[0],a*x[1])
def norm2(x): return x[0]*x[0]+x[1]*x[1]
def cs(xs):
    xs=list(xs)
    return (sum(x[0] for x in xs),sum(x[1] for x in xs))
def dot(x,y): return x[0]*y[0]+x[1]*y[1]
def z(): return (F(rng.randint(-8,8),rng.randint(1,5)), F(rng.randint(-8,8),rng.randint(1,5)))
def pos(): return F(rng.randint(1,12),rng.randint(1,5))

def model(n):
    eta=pos(); w=[pos() for j in range(n)]; q=[pos()]+[pos() if rng.randrange(3) else F(0) for j in range(n)]
    y=[z() for j in range(n+1)]
    return eta,w,q,y

def vals(b,eta,w,q,y):
    E=eta*norm2(b[0])+sum(norm2(x) for x in b[1:])
    N=sum(a*norm2(sub(x,t)) for a,x,t in zip(q,b,y))
    P=sum(a*norm2(sub(x,b[0])) for a,x in zip(w,b[1:]))
    return E,N,P

def certificate(eta,w,q,y,sign,mu,nu):
    g=[mu+nu*a-sign*v for a,v in zip(q[1:],w)]
    h=mu*eta+nu*q[0]-sign*sum(w)-sum(v*v/d for v,d in zip(w,g))
    check('positive Schur diagonals and complement',all(v>0 for v in g) and h>0)
    d=[mul(a,t) for a,t in zip(q,y)]
    r=sub(d[0],cs(mul(sign*v/gj,dj) for v,gj,dj in zip(w,g,d[1:])))
    u0=mul(1/h,r)
    u=[u0]+[mul(1/gj,sub(dj,mul(sign*v,u0))) for v,gj,dj in zip(w,g,d[1:])]
    S=sum(norm2(dj)/gj for gj,dj in zip(g,d[1:]))+norm2(r)/h
    check('arrowhead inverse contraction',S==sum(dot(x,t) for x,t in zip(d,u)))
    b=[mul(nu,x) for x in u]
    E,N,P=vals(b,eta,w,q,y)
    c=sum(a*norm2(t) for a,t in zip(q,y))
    dual=mu*E+nu*(N-c)+nu*nu*S
    check('exact extremizer and dual value',dual==sign*P)
    for _ in range(3):
        a=[z() for _ in b]; Ae,An,Ap=vals(a,eta,w,q,y)
        delta=[sub(x,t) for x,t in zip(a,b)]
        sq=h*norm2(delta[0])+sum(gj*norm2(add(dj,mul(sign*v/gj,delta[0]))) for gj,v,dj in zip(g,w,delta[1:]))
        check('exact completing-square gap',mu*Ae+nu*(An-c)+nu*nu*S-sign*Ap==sq and sq>=0)

for case in range(80):
    n=1+case%9;eta,w,q,y=model(n)
    # Diagonal dominance after weighting: K <= 2 sum(w)/min(eta,1) * D.
    mu=1+2*sum(w)/min(eta,F(1));nu=pos()
    for sign in (-1,1):certificate(eta,w,q,y,sign,mu,nu)

# Null family: construct rational radius and weighted mean (possibly complex)
# with a known rational modulus, by choosing the mean on the real axis.
for case in range(100):
    n=1+case%7;eta,w,q,y=model(n); Q=sum(q)
    old=mul(1/Q,cs(mul(a,t) for a,t in zip(q,y)))
    m=F(case%11-5,2); center=(m,F(0)); y=[add(sub(t,old),center) for t in y]
    V=sum(a*norm2(sub(t,center)) for a,t in zip(q,y))
    r=F(case%8,3);E=(eta+n)*r*r
    b0=(max(-r,min(r,m)),F(0));b=[b0]*(n+1)
    be,bn,bp=vals(b,eta,w,q,y)
    d02=V+Q*max(abs(m)-r,0)**2
    check('null threshold attained',be<=E and bn==d02 and bp==0)
    # Arbitrary feasible constant (real rational); exact projection comparison.
    for j in range(5):
        k=(r*F(j-2,2),F(0)); ke,kn,kp=vals([k]*(n+1),eta,w,q,y)
        check('null threshold lower bound',ke<=E and kn>=d02 and kp==0)
    B=[z() for j in range(n+1)]
    v=[sub(t,B[0]) for t in B[1:]]
    vmean=mul(1/(eta+n),cs(v)); Rv=[mul(-1,vmean)]+[sub(t,vmean) for t in v]
    Z=[sub(t,a) for t,a in zip(B,Rv)]
    check('energy projection onto null',len(set(Z))==1 and vals(Z,eta,w,q,y)[0]<=vals(B,eta,w,q,y)[0])
    # Squared Frobenius bound on the sharp operator norm (rational upper bound).
    G=sum(sum(q[i]*(F(int(i==j))-1/(eta+n))**2/w[j-1] for i in range(n+1)) for j in range(1,n+1))
    check('projection noise amplification bound',sum(a*norm2(t) for a,t in zip(q,Rv))<=G*vals(B,eta,w,q,y)[2])

# E=delta^2=1, y=(1,1), n=eta=w=q=1. Exact endpoints.
eta=F(1); w=[F(1)];q=[F(1),F(1)];y=[(F(1),F(0))]*2
check('joint-budget example minimum',vals([(F(1,2),F(0))]*2,eta,w,q,y)==(F(1,2),F(1,2),F(0)))
check('joint-budget example maximum',vals([(F(0),F(0)),(F(1),F(0))],eta,w,q,y)==(F(1),F(1),F(1)))
# Individual disk relaxation: imaginary component squared is 7/16.
check('strict disk relaxation',2*(F(1,16)+F(7,16))==1 and F(9,16)+F(7,16)==1 and 4*F(7,16)==F(7,4))
# Inconsistent, feasible-but-nonzero, and null-feasible regimes.
check('empty regime',F(1,8)<F(1,4)) # y=(1/2,0), E=0: min noise=1/4.
y=[(F(1),F(0)),(-F(1),F(0))]
check('nonzero regime',vals(y,eta,w,q,y)==(F(2),F(0),F(4)) and F(1)<F(2))
check('null-feasible regime',vals([(F(0),F(0))]*2,eta,w,q,y)==(F(0),F(2),F(0)))
result={'status':'PASS','seed':20261215,'arithmetic':'fractions.Fraction; Gaussian rational pairs','models':80,'signed_dual_certificates':160,'null_models':100,'checks':counts,'total_assertions':sum(counts.values()),'python':sys.version.split()[0],'notes':'Finite exact regression tests, not a substitute for the theorem proofs. No numerical SDP solver was invoked.'}
Path(__file__).with_name('joint_energy_verification.json').write_text(json.dumps(result,indent=2)+'\n')
print(json.dumps(result,indent=2))
