#!/usr/bin/env python3
"""R5 rational constant comparisons and integer identities, not zero enumeration or a Lean replay."""
from fractions import Fraction as F
from verify_constants import log_iv, exp2_iv, pi_iv
from collections import Counter
import json
checks = {}
def test(name, condition):
    assert condition, name
    checks[name] = True
H=3*10**12
_,e2hi=exp2_iv()
test('e^2<8',e2hi<8)
test('log H<29',log_iv(H)[1]<29)
test('log2<1',log_iv(2)[1]<1)
plo,_=pi_iv()
test('derivative local zero count',1/(2*plo)+2<3)
test('kernel constant',16+192<210)
test('convolution row sum',3+2*F(7,4)<7)
# zeta(2) <= 1+1/4+integral_2^infty x^-2 dx = 7/4
bins=18*(F(900,H)+300+F(60,9)+F(2,27))
test('sum square bin bound',bins<5600)
coef=2*210*23**2*2*7*5600
test('tail coefficient',coef<17500000000)
test('high norm at 2^83',F(17500000000*2**83,H**3)<F('.08')**2)
test('low norm',F(3,2)*F('.730')**2<F('.895')**2)
test('energy coefficient',(F('.895')+F('.08'))**2<F('.951'))
test('large-scale Cnr coefficient',F('.951')-F('.04')==F('.911')<1)
# exact discrete power and ramification cost identity across different primes and m
counts=Counter()
for p in [2,3,5,7,11,13,17,19,23,29,31]:
  for m in range(1,301):
    q=1; powers=[]
    while q*p<=m:
      q*=p; powers.append(q)
    vals=[]
    for j in range(1,m+1):
      n=j; d=1
      while n%p==0:
        n//=p; d*=p
      vals.append(d)
    assert max(vals)==q
    counts['maximum power identity']+=1
    assert sum(vals)==m+sum((p-1)*(r//p)*(m//r) for r in powers)
    counts['sum power identity']+=1
    assert q<=m<q*p
    counts['uniform radius comparison']+=1
    h=len(powers)+2
    den=p**(h-1)*(p-1)
    assert max(F(v,den) for v in vals)==F(q,den)
    counts['maximum normalized valuation']+=1
result={'rational_comparisons':checks,'integer_identity_counts':dict(counts),'total':len(checks)+sum(counts.values()),'all_passed':True,'H':H,'finite_energy_range':[4096,2**83],'dyadic_range':[12,83],'high_tail_coefficient':coef,'high_squared_norm_upper_at_endpoint':float(F(17500000000*2**83,H**3)),'scope':'Arithmetic comparisons and finite power identities only. The analytical proof is in the manuscript. No new zero enumeration, kernel replay, or specialist existence verification.'}
with open('R5_Verification.json','w') as f:json.dump(result,f,indent=2)
print(json.dumps(result,indent=2))
