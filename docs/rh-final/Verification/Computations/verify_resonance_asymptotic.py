#!/usr/bin/env python3
"""Rational interval certificates for the true Mobius-weight resonance shift.
Analytic identities and the uniform error estimate are proved in the manuscript.
No floating point is used in assertions; decimals in JSON are for display only.
"""
from fractions import Fraction as F
from math import gcd, isqrt
from functools import lru_cache
import json
from verify_constants import log_iv, pi_iv, exp2_iv

SCALE=10**24
class IV:
    def __init__(self, lo, hi=None):
        self.lo=F(lo); self.hi=F(lo if hi is None else hi)
        assert self.lo<=self.hi
    @staticmethod
    def of(x):return x if isinstance(x,IV) else IV(x)
    def __add__(self,y):
        y=IV.of(y);return IV(self.lo+y.lo,self.hi+y.hi)
    __radd__=__add__
    def __neg__(self):return IV(-self.hi,-self.lo)
    def __sub__(self,y):return self+-IV.of(y)
    def __rsub__(self,y):return IV.of(y)+-self
    def __mul__(self,y):
        y=IV.of(y); a=[self.lo*y.lo,self.lo*y.hi,self.hi*y.lo,self.hi*y.hi];return IV(min(a),max(a))
    __rmul__=__mul__
    def __truediv__(self,y):
        y=IV.of(y);assert not y.lo<=0<=y.hi
        return self*IV(1/y.hi,1/y.lo)
    def square(self):
        a,b=self.lo,self.hi
        return IV(0 if a<=0<=b else min(a*a,b*b),max(a*a,b*b))
    def rounded(self):
        a=self.lo*SCALE;b=self.hi*SCALE
        return IV(F(a.numerator//a.denominator,SCALE),F(-((-b.numerator)//b.denominator),SCALE))
    def record(self):return {'lower_exact':str(self.lo),'upper_exact':str(self.hi),'lower_display':float(self.lo),'upper_display':float(self.hi)}

@lru_cache(None)
def log(x):return IV(*log_iv(F(x))).rounded()

@lru_cache(None)
def factor_data(n):
    k=n;mu=1;density=F(1);p=2
    while p*p<=k:
        if k%p==0:
            k//=p
            if k%p==0:return 0,F(0)
            mu=-mu;density*=F(p,p+1)
        p+=1
    if k>1:mu=-mu;density*=F(k,k+1)
    return mu,density

# Primitive of t^{-k} log^2(t), k>1.
def primitive(k,t):
    p=k-1; l=log(t)
    return -F(1,t**p)*(l.square()/p+2*l/(p*p)+F(2,p**3))

def certify():
    checks={}
    def check(name,condition):
        assert condition,name
        checks[name]=True
    l2=log(2); pi=IV(*pi_iv()).rounded(); sqpi=pi.square()
    I2=F(8,3)*l2.square()-F(16,9)*l2+F(16,27)
    I1=F(8,3)*l2-F(8,9)
    check('0 < I1,I2 < 1',I1.lo>0 and I2.lo>0 and I1.hi<1 and I2.hi<1)
    # A = int_{1/2}^infty R(t)^2 log^2(t) / t^4 dt.
    T=128; slopes=[0,2,-3,-1,1,3,-2,0]; offsets=[0,-1,4,1,-3,-8,7,0]
    A=IV(0)
    for j in range(1,2*T):
        a,b=F(j,2),F(j+1,2); k=j%8; shift=4*(j//8)
        m=slopes[k]; c=offsets[k]-m*shift
        cell=(m*m*(primitive(2,b)-primitive(2,a))+2*m*c*(primitive(3,b)-primitive(3,a))+c*c*(primitive(4,b)-primitive(4,a))).rounded()
        A+=cell
    lt=log(T)
    A_tail=(lt.square()/3+2*lt/9+F(2,27))/T**3
    A=IV(A.lo,A.hi+A_tail.hi).rounded()
    # H/density: exact sum over coprime squarefree reduced ratios.
    N=128;q=F(7,24); H=q*I2;terms=1
    for b in range(2,N+1):
        mb,db=factor_data(b)
        if not mb:continue
        for a in range(1,b):
            ma,da=factor_data(a)
            if not ma or gcd(a,b)!=1:continue
            Q=(F(7,24) if a*b%2 else -F(3,4))/ (a*a*b*b)
            Iab=F(a,b*b)*(I2+(log(a)-log(b))*I1)
            H+=(2*Q*ma*mb*da*db*Iab).rounded();terms+=2
    # Tail bound: <= 3/2 * int_N^infty (1+log t)^2/t^4 dt.
    L=1+log(N)
    H_tail=F(3,2)*(L.square()/3+2*L/9+F(2,27))/N**3
    H=IV(H.lo-H_tail.hi,H.hi+H_tail.hi).rounded()
    kappa=9*(A+H-q*I2)/sqpi
    check('diagonal displayed enclosure', A.lo>F('.04907150') and A.hi<F('.04907580'))
    check('resonance displayed enclosure', H.lo>F('.18896727') and H.hi<F('.18898558'))
    check('strict displayed kappa enclosure', kappa.lo>F('.0464364') and kappa.hi<F('.0464571'))
    check('strict lower .0464',kappa.lo>F('.0464'))
    check('strict upper .0465',kappa.hi<F('.0465'))
    # Explicit uniform error constants used in the manuscript.
    e2_lo,_=exp2_iv(); sqrt2_hi=F('1.41421357');zeta2= sqpi/6
    check('sqrt2 upper',sqrt2_hi**2>2)
    check('max weight <1.4',2*l2.hi<F('1.4'))
    check('variation weight <2.2',F(2,1)/F('2.718')+2*l2.hi<F('2.2'))
    check('e >2.718',sum(F(1,1) if j==0 else F(1,__import__('math').factorial(j)) for j in range(8))>F('2.718'))
    check('product endpoint plus variation <9',F('1.4')**2+2*F('1.4')*F('2.2')<9)
    check('removed index 1 cost <2',2*F('.4')*F('.75')*F('1.4')*zeta2.hi+q*F('.4')**2<2)
    check('resonance pointwise error <130',F(3,4)*9*sqrt2_hi*(zeta2.hi**4+2*zeta2.hi**2)+2<130)
    var_A=2/e2_lo+4*l2.hi**2+12*(l2.hi**2-2*l2.lo+2)
    check('diagonal weighted variation <16',var_A<16)
    check('diagonal pointwise error <70',3*sqrt2_hi*16+1<70)
    check('P pointwise error <19',3*sqrt2_hi*(2/e2_lo+8*l2.hi**2)+1<19)
    check('integrated error <260',(130+70+q*19)*F(2,3)*(2*sqrt2_hi-1)<260)
    # Threshold using Y>=2^31, sqrt(Y)>46000.
    check('sqrt(2^31)>46000',46000**2<2**31)
    check('uniform lower shift .04',F('.0464')-F(260,46000)>F('.04'))
    check('conditional finite-scale coefficient <.76',F(3,2)*F('.730')**2-F('.04')<F('.76'))
    check('conditional limsup <.751',F(3,2)*F('.729')**2-F('.0464')<F('.751'))
    return {'status':'passed','assertion_count':len(checks),'checks':checks,'cutoffs':{'ratio':N,'diagonal_t':T,'diagonal_cells':2*T-1,'ordered_ratio_terms':terms},'I2':I2.rounded().record(),'diagonal_integral_A':A.record(),'resonance_integral_H':H.record(),'ratio_tail_bound':H_tail.rounded().record(),'diagonal_tail_bound':A_tail.rounded().record(),'kappa':kappa.rounded().record(),'scope':'Exact rational interval certificates for unconditional resonance correction and conditional RH corollaries.'}
if __name__=='__main__':print(json.dumps(certify(),indent=2))
