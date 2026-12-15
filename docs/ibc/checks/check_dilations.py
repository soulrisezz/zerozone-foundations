"""Exact-arithmetic checks for the three IBC articles."""
from fractions import Fraction as F
from itertools import product,combinations
from math import isqrt
def box():
 nodes=[16,256,1296,4096,20736]
 def profile(x):
  out=[]
  for t in [16,256]:
   a=F(15*x[t]-6*x[16*t]+x[81*t],isqrt(t))
   out += [max(a,0),max(-a,0)]
  return out
 c={m:m%7-3 for m in nodes}
 def path(Q):
  ctr=profile(c)
  rem=[m for m in nodes if m not in Q]
  e=F(0)
  for signs in product([-1,1],repeat=len(rem)):
   delta=dict(zip(rem,signs))
   p=profile({m:c[m]+delta.get(m,0)*isqrt(m) for m in nodes})
   e=max(e,sum(abs(x-y) for x,y in zip(p,ctr)))
  return e
 mm=[min(path(Q) for Q in combinations(nodes,k)) for k in range(6)]
 assert mm==[96,57,33,18,9,0]
 print('Dilation errors divided by log 16',mm)
def fourth(X):
 n=isqrt(isqrt(X))
 j0=max(1,isqrt(isqrt(X//2))-2)
 j1=isqrt(isqrt(X*2))+3
 def f(j):
  t=j**4
  return t*max(F(0),min(F(2*t,X)-1,2-F(t,X)))
 def slope(i):
  if i==0:return F(0)
  return (f(i+1)-f(i))/((i+1)**4-i**4)
 a=[slope(i)-slope(i-1) for i in range(j0,j1+1)]
 assert sum(a)==0 and sum(x*j**4 for j,x in enumerate(a,start=j0))==0
 e0=sum(map(abs,a));e6=sum(sorted(map(abs,a),reverse=True)[6:])
 if X==16: assert e0==F(512,195) and e0-max(map(abs,a))==F(256,195)
 assert e0<=10 and e6<=4
 if n>=64:
  assert e0>=10-F(672,n) and e6>=4-F(672,n)
 return float(e0),float(e6)
def ram():
 count=0
 for p in (2,3,5,7):
  for a in range(6):
   for d in range(1,20):
    for c in range(1,10):
     t=F(c,d)
     h=t+sum(min(1,p**(b-1)*(p-1)*t) for b in range(1,a+1))
     # Repeated p-th root ramification via the binomial Newton polygon.
     r=t
     for i in range(a):r=min(p*r,r+1)
     assert h==r
     count+=1
 print('Ramification consistency cases',count)
if __name__=='__main__':
 box()
 for x in range(3,101):fourth(x)
 for m in [64,97,128,256,512,1024,2048]:
  print('N, e0, e6',m,*fourth(m**4))
  for x in (m**4-1,m**4+1,m**4+2*m*m*m,m**4//2):fourth(x)
 ram()
