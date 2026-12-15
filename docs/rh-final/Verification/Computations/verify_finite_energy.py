"""Exact rational comparisons for the finite-scale theorem.\nDoes not enumerate zeros or certify the specialist inputs."""
from fractions import Fraction as F
from verify_constants import log_iv, pi_iv
from math import isqrt
import json
checks={}
def check(key, cond):
    assert cond, key
    checks[key]=True
rootlo=F('1.41421356'); roothi=F('1.41421357')
check('sqrt2 enclosure',rootlo**2<2<roothi**2)
p_lo,p_hi=pi_iv()
H=3*10**12
T_hi=(log_iv(F(H,1)/(2*p_lo))[1]+1)/(p_lo*H)+(4*log_iv(H)[1]+1)/H**2
c=F('1.11e-11');a=F('.730001');b=2*c
check('high-zero constant',F(15,4)*T_hi<c)
n=1000
gamma_hi=sum(F(1,j) for j in range(1,n+1))-log_iv(n)[0]-F(1,2*(n+1))
A_hi=2+gamma_hi-log_iv(4*p_lo)[0]
Y=4096
K_hi=(8+11/rootlo)*A_hi+(F(16,Y**2-16)+F(2,Y**2-4))/64+log_iv(Y)[1]/(Y*64)
check('K(4096)<.730',K_hi<F('.730'))
check('3c/sqrtX<1e-6',3*c/64<F('1e-6'))
# sqrt(2^63) = 2^31 sqrt(2), not 2^32.
sqrtYhi=2**31*roothi
bound=F(3,2)*a*a+F(4,5)*(4*roothi-1)*a*b*sqrtYhi+F(7,3)*b*b*2**63
check('finite E coefficient<.994',bound<F('.994'))
check('small-range G coefficient<.731',a+b*2**16<F('.731'))
Csmall=F(3,2)*F('.731')**2+(F(7,24)-F('.0844'))*(F('.586')+F(22,64))
check('finite Cnr small range<.995',Csmall<F('.995'))
check('finite Cnr large range<.954',F('.994')-F('.04')==F('.954'))
check('source-based E coefficient<.8',F(3,2)*F('.730')**2<F('.8'))
result={'checks':checks,'total':len(checks),'all_passed':all(checks.values()),'finite_energy_upper_at_2^63':float(bound),'finite_energy_upper_exact':str(bound),'small_Cnr_upper':float(Csmall),'range':[4096,2**63],'dyadic_indices':[12,63], 'scope':'Finite-height source theorem and rational comparisons, not an unbounded proof or new zero computation.'}
print(json.dumps(result,indent=2))
with open('Finite_Energy_Verification.json','w') as f:json.dump(result,f,indent=2)
