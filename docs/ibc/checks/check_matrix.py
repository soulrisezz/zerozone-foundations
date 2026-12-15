"""Finite examples for translation selection, interpolation, log det and theta."""
from fractions import Fraction as Q
from math import comb, ceil
from itertools import combinations, product
# Eight translates and a strict h threshold.
N,B,mu,h=8,2,1,Q(1,2)
bad=ceil(N*(B-mu)/(B-h))-1
assert bad==5 and Q(comb(bad,3),comb(N,3))==Q(10,56)
assert sum(set(t).issubset(range(bad)) for t in combinations(range(N),3))==10
# Sample at the congruence knots and interpolate at 8.
grid=[2]+[k for k in range(3,17) if k%5==1]+[17]
assert grid==[2,6,11,16,17] and len(grid)*4==20
assert (Q(1,6)-Q(1,8))/(Q(1,6)-Q(1,11))==Q(11,20)
# Remaining diagonal for observed column (2,1).
a,b,R,Y=1,4,2,1
lo=a+Q(Y**2,R-a)
hi=b-Q(Y**2,b-R)
assert (R*lo-Y**2,R*hi-Y**2)==(3,6)
# The point evaluation estimator on weights 3,2,1,1.
eta=Q(1,2)
alpha=[3,2,1,1]
t=2
r=[min(eta,Q(w,t)) if i<2 else Q(w,t) for i,w in enumerate(alpha)]
assert sum(q*q for q in r)==1
assert sum(w*q for w,q in zip(alpha,r))==t+eta*sum(max(0,w-t*eta) for w in alpha[:2])==Q(7,2)
# Noisy divisor inversion on the five squarefree indices up to six.
I=(1,2,3,5,6)
mob={1:1,2:-1,3:-1,5:-1,6:1}
def radius(J):
    radii=[Q(1,4) if q in J else Q(1) for q in I]
    def norm(v):
        return sum(abs(sum(mob[q//g]*x for q,x in zip(I,v) if q%g==0)) for g in I)
    return max(norm([x*y for x,y in zip(z,radii)]) for z in product((-1,1),repeat=5))
assert min(radius(J) for J in combinations(I,2))==Q(13,2)
print('R10 and R13 finite examples and 320 divisor-inversion cases passed.')
