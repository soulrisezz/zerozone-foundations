"""Integer outward intervals for finite noisy cyclic observation counts.
All decisions use fixed-point intervals, not floating point. 96-bit scale.
Also demonstrates rigorous rational grid enclosure for the real M=2 gap.
"""
from fractions import Fraction as F
from pathlib import Path
import math, json, csv, sys
import numpy as np
P=Path(__file__).parent; B=1<<96
class I:
    __slots__=('l','h')
    def __init__(self,x=0,y=None,raw=False):
        if raw:self.l,self.h=int(x),int(y);return
        x=F(x);y=x if y is None else F(y)
        self.l=x.numerator*B//x.denominator;self.h=-((-y.numerator*B)//y.denominator)
    def __add__(x,y):
        if not isinstance(y,I):y=I(y)
        return I(x.l+y.l,x.h+y.h,True)
    __radd__=__add__
    def __neg__(x):return I(-x.h,-x.l,True)
    def __sub__(x,y):return x+(-y if isinstance(y,I) else I(-F(y)))
    def __rsub__(x,y):return I(y)+(-x)
    def __mul__(x,y):
        if not isinstance(y,I):y=I(y)
        a=[x.l*y.l,x.l*y.h,x.h*y.l,x.h*y.h]
        return I(min(a)//B,-((-max(a))//B),True)
    __rmul__=__mul__
    def inv(x):
        assert x.l>0
        return I(B*B//x.h,-((-B*B)//x.l),True)
    def __truediv__(x,y):return x*(y if isinstance(y,I) else I(y)).inv()
    def __rtruediv__(x,y):return I(y)*x.inv()
    def dec(x):return [float(F(x.l,B)),float(F(x.h,B))]

def atan_recip(n,terms=50):
    a=sum((F((-1)**k,(2*k+1)*n**(2*k+1)) for k in range(terms)),F(0))
    tail=F((-1)**terms,(2*terms+1)*n**(2*terms+1))
    return I(min(a,a+tail),max(a,a+tail))
pi=16*atan_recip(5)-4*atan_recip(239);lam=pi*pi/2
assert pi.l>3*B and pi.h<4*B
# All sin arguments are in [0,pi/2], hence |x|<2. Evaluate degree-39
# Taylor polynomial and bound the analytic remainder by 2^40/40!.
rem=I(F(2**40,math.factorial(40))).h

def sin_I(x):
    assert 0<=x.l<=x.h<2*B
    xx=x*x;term=x;result=x
    for k in range(1,20):
        term=term*xx/((2*k)*(2*k+1))
        result=result+term if k%2==0 else result-term
    return I(result.l-rem,result.h+rem,True)

def count(M,tau,g,eta=1,r=1,noiseless=False,exact_ref=False):
    v=[]; tau=I(tau);g=I(g);eta=I(eta);r=I(r)
    for d in range(1,M//2+1):
        s=sin_I(pi*d/M); z=1/(4*s*s*tau)
        v.extend([z]*(1 if 2*d==M else 2))
    assert len(v)==M-1
    k=0
    while k<len(v) and v[k].l>=B:k+=1
    assert all(z.h<B for z in v[k:]),'threshold ambiguity'
    T=[I(0)]
    for z in v:
        lz=lam*z
        T.append(T[-1]+lz/(1+(I(1) if noiseless else 1+1/r)*lz))
    U=[None]*(M);U[-1]=I(0)
    for j in range(M-2,k-1,-1):U[j]=U[j+1]+v[j]/(1-v[j])
    def margin(m):
        corr=T[m] if noiseless or exact_ref else (g*T[m]/(g+T[m]) if T[m].h>0 and g.l>0 else I(0))
        return eta+corr-U[m]
    l,h=k,M-1
    while l<h:
        m=(l+h)//2;s=margin(m)
        if s.l>=0:h=m
        elif s.h<0:l=m+1
        else:raise ArithmeticError('uncertain sign')
    assert margin(l).l>=0
    prev=margin(l-1) if l>k else None
    assert prev is None or prev.h<0
    return l,margin(l).dec(),None if prev is None else prev.dec(),k
rows=[]
for M in [256,4096,65536]:
    tau=M # dense fraction regime, eta=g=1
    for case,ta,g,nn,ee in [('linear_threshold',tau,1,False,False),('fixed_reference',2**(5*(M.bit_length()-1)//4),1,False,False),('noiseless',2**(5*(M.bit_length()-1)//4),1,True,False),('exact_reference',2**(5*(M.bit_length()-1)//4),1,False,True)]:
        m,s,p,k=count(M,ta,g,noiseless=nn,exact_ref=ee)
        rows.append(dict(M=M,tau=ta,case=case,count=m,compulsory=k,pass_margin=s,previous_margin=p)); print(M,case,m,flush=True)
# Exact rational global grid upper/lower. u,v range [-3,3], step 1/L;
# Euclidean net radius <=h=1/L. E_h=6+5h+h², D_h=6+15h/2+9h²/4
# valid since sqrt(6)<5/2 and sqrt(2)<3/2. e_h <=2(5+h)h.
# Multiply the energy and mismatch tests by 4L²; integer arithmetic int64.
grid=[]
for L in [16,32,64,128,256,512]:
    vals=np.arange(-3*L,3*L+1,dtype=np.int64); vmax=0;vmin=10**30;wmax=0;wmin=10**30
    for u in vals:
        pe=(vals-u)**2
        e=4*(u*u+vals*vals)
        d=8*(u-L)**2+2*(vals-2*L)**2
        ok=(e<=24*L*L+20*L+4)&(d<=24*L*L+30*L+9)
        if ok.any():vmax=max(vmax,int(pe[ok].max()));vmin=min(vmin,int(pe[ok].min()))
        orig=(e<=24*L*L)&(d<=24*L*L)
        if orig.any():wmax=max(wmax,int(pe[orig].max()));wmin=min(wmin,int(pe[orig].min()))
    err=F(10,L)+F(2,L*L); low=F(wmax,L*L);up=F(vmax,L*L)+err
    assert low<=up
    grid.append(dict(L=L,max_lower=float(low),max_upper=float(up),min_lower=float(max(F(0),F(vmin,L*L)-err)),min_upper=float(F(wmin,L*L)),upper_exact=str(up)))
assert F(grid[-1]['upper_exact'])<10
out=dict(status='PASS',precision_bits=96,finite_design_cases=rows,real_gap_grid=grid,notes='Finite cyclic counts are certified by outward integer intervals. Grid upper and lower bounds use exact integer comparisons; displayed decimals are illustrative.')
(P/'finite_design_certificates.json').write_text(json.dumps(out,indent=2)+'\n')
print(json.dumps(grid[-1],indent=2))
