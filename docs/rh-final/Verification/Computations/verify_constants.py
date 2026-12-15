#!/usr/bin/env python3
"""Exact rational certificates for all displayed numerical bounds.
No zeta-zero enumeration or Lean proof checking is performed here.
"""
from fractions import Fraction as F
from math import factorial, isqrt
import json

def log_unit(x, n=48):
    assert 1 <= x <= 2
    z=(x-1)/(x+1)
    a=2*sum((z**(2*j+1)/F(2*j+1) for j in range(n)),F(0))
    return a,a+2*z**(2*n+1)/((2*n+1)*(1-z*z))

def log_iv(x):
    x=F(x); assert x>0
    k=0
    while x>2: x/=2; k+=1
    while x<1: x*=2; k-=1
    a,b=log_unit(x); l,h=log_unit(F(2))
    return a+k*(l if k>=0 else h), b+k*(h if k>=0 else l)

def atan_iv(x,n=48):
    a=sum(((-1)**j*x**(2*j+1)/F(2*j+1) for j in range(n)),F(0))
    b=a+(-1)**n*x**(2*n+1)/F(2*n+1)
    return min(a,b),max(a,b)

def pi_iv():
    a,b=atan_iv(F(1,5)); c,d=atan_iv(F(1,239))
    return 16*a-4*d,16*b-4*c

def exp2_iv(n=32):
    a=sum((F(2)**j/factorial(j) for j in range(n+1)),F(0))
    return a,a+F(2)**(n+1)/factorial(n+1)/(1-F(2,n+2))

def certify():
    checks={}
    def check(name,condition):
        assert condition,name
        checks[name]=True
    p_lo,p_hi=pi_iv(); l_lo,l_hi=log_iv(2)
    root_lo=F('1.41421356');root_hi=F('1.41421357')
    check('sqrt2 lower',root_lo**2<2);check('sqrt2 upper',root_hi**2>2)
    n=1000
    gamma_hi=sum((F(1,j) for j in range(1,n+1)),F(0))-log_iv(n)[0]-F(1,2*(n+1))
    A_hi=2+gamma_hi-log_iv(4*p_lo)[0]
    check('A_zeta < 0.046192',A_hi<F('0.046192'))
    KB=(3+5/root_lo)*A_hi
    check('K_B < 0.301889',KB<F('0.301889'))
    KD=(8+11/root_lo)*A_hi
    check('K_D < 0.729',KD<F('.729'))
    I_hi=F(8,3)*l_hi**2-F(16,9)*l_lo+F(16,27)
    check('I2 < 0.642',I_hi<F('.642'))
    e2_lo,_=exp2_iv()
    check('squarefree remainder coefficient <18',3*root_hi*(2/e2_lo+8*l_hi**2)<18)
    check('integrated squarefree remainder coefficient <22',18*F(2,3)*(2*root_hi-1)<22)
    a=[0,2,-3,-1,1,3,-2,0]; c=[0,-1,4,1,-3,-8,7,0]
    q0=F(0); mean=F(0)
    for j,(aa,cc) in enumerate(zip(a,c)):
        L=F(j,2); R=F(j+1,2)
        mean+=(F(aa,2)*(R**2-L**2)+cc*(R-L))/4
        q0+=(F(aa*aa,3)*(R**3-L**3)+aa*cc*(R**2-L**2)+cc*cc*(R-L))/4
    check('period mean zero',mean==0)
    check('period mean square',q0==F(7,24))
    check('slope total variation',sum(abs(a[j]-a[j-1]) for j in range(8))==20)
    Y=65536; root=isqrt(Y); check('threshold square',root**2==Y)
    K=KD+(F(16,Y*Y-16)+F(2,Y*Y-4))/root+log_iv(Y)[1]/(Y*root)
    check('K(65536) < 0.730',K<F('.730'))
    check('9I2/pi^2 <0.586',9*I_hi/p_lo**2<F('.586'))
    coarse=F(3,2)*F('.730')**2+F(7,24)*(F('.586')+F(22,256))
    check('exact C_nr coefficient',coarse==F(1911037,1920000))
    check('coarse C_nr bound < 1',coarse<1)
    check('area coefficient < 0.057',F(2,3)*(2*root_hi-1)*A_hi<F('.057'))
    # Conditional on RH, all k>=2.
    X=81
    check('full RH sign k>=3',(F('.303')+F(2,(X*X-4)*9)+F(1,4*X*9))**2<F(1,4)-F(5,X))
    X=16
    check('full RH sign k=2',(F('.303')*4+F(2,X*X-4))**2<F(27,16))
    # Finite-height theorem + HSW zero count (no global RH here).
    H=3*10**12
    lh=log_iv(H)
    check('log H > 28',lh[0]>28)
    check('HSW error <=log t',(F('.1038')+F('.2573'))*28+F('9.3675')<28)
    TH=(lh[1]-log_iv(2*p_lo)[0]+1)/(p_lo*H)+(4*lh[1]+1)/H**2
    alpha=F('2.23e-11'); beta=F('4.2e-11')
    check('tail V <2.23e-11',F(15,2)*TH<alpha)
    check('tail V2 <4.2e-11',14*TH<beta)
    check('V2 low-zero coefficient <0.66',14*A_hi<F('.66'))
    def rem(k):
        x=k**4
        return (F(2,x*x-4)+F(1,4*x))/k**2
    def sbound(k):
        x=k**4
        return F('.303')*k**2+alpha*x+F(2,x*x-4)+F(1,4*x)
    check('finite k=2',sbound(2)**2<F(27,16))
    check('finite k=3',sbound(3)**2<F(81,4)-5)
    check('finite 4..50000',(F('.303')+alpha*50000**2+rem(4))**2<F(1,4)-F(5,256))
    X0=50000**4
    logX0=log_iv(2*X0)
    check('prime-power ratio decreasing for X>=X0',logX0[0]>4)
    primepower=root_hi*logX0[1]**2/(l_lo*50000**2)
    check('higher prime powers <1e-5 X',primepower<F('1e-5'))
    square_error=F('.66')/50000**2+beta+F(2,X0*(X0**2-4))
    check('weighted prime v^2 sum >= .499X',primepower+square_error<F('.001'))
    check('large k error <1e-6 sqrtX',rem(50000)<F('1e-6'))
    margins=[]
    for low,high,upper,lower in [(50000,300000,'5.337','20.209'),(300000,450000,'23.221','23.802'),(450000,457000,'24.605','24.620')]:
        ub=(F('.303')+alpha*high**2+F('1e-6'))**2
        lb=F('.499')*(4*log_iv(low)[0]-l_hi-2)
        check(f'outward upper [{low},{high}]',ub<F(upper))
        check(f'outward lower [{low},{high}]',lb>F(lower))
        check(f'negative sign [{low},{high}]',F(upper)<F(lower))
        margins.append({'k':[low,high],'S2_over_X_upper':upper,'J_over_X_lower':lower,'margin':str(F(lower)-F(upper))})
    # Sharp squarefree spectrum and improved infinite-scale bounds (under RH).
    lam_lo=F('0.0844')
    check('sharp spectral lower > .0844', F(5,6)/p_hi**2>lam_lo)
    check('sharp spectral upper < .5826', F(23,4)/p_lo**2<F('.5826'))
    Y=4096; root=isqrt(Y)
    Knew=KD+(F(16,Y*Y-16)+F(2,Y*Y-4))/root+log_iv(Y)[1]/(Y*root)
    check('K(4096) < .730',Knew<F('.730'))
    for y, cap in [(4096,'.993'),(65536,'.939')]:
        improved=F(3,2)*F('.730')**2+(F(7,24)-lam_lo)*(F('.586')+F(22,isqrt(y)))
        check(f'improved nonresonant bound at {y}',improved<F(cap))
    # Symmetry rho -> 1-conj(rho) halves the high-zero coefficient,
    # with the retained +1 contribution from X^beta + X^(1-beta) <= X+1.
    alpha2=F('1.11e-11'); beta2=F('2.08e-11')
    check('paired tail V < 1.11e-11',F(15,4)*TH<alpha2)
    check('paired tail V2 < 2.08e-11',7*TH<beta2)
    def sbound2(k):
        x=k**4
        return F('.303')*k**2+alpha2*(x+1)+F(2,x*x-4)+F(1,4*x)
    check('paired finite k=2',sbound2(2)**2<F(27,16))
    check('paired finite k=3',sbound2(3)**2<F(81,4)-5)
    # The normalized term k^2 + k^(-2) increases for k>=1.
    check('paired finite 4..50000',(F('.303')+alpha2*(50000**2+F(1,50000**2))+rem(4))**2<F(1,4)-F(5,256))
    err2=F('.66')/50000**2+beta2*(1+F(1,X0))+F(2,X0*(X0**2-4))
    check('paired weighted prime v^2 sum >= .499X',primepower+err2<F('.001'))
    check('paired large k error incl plus one < 1e-6',rem(50000)+alpha2/50000**2<F('1e-6'))
    improved_margins=[]
    for low,high,upper,lower in [(50000,300000,'1.696','20.252'),(300000,550000,'13.402','23.828'),(550000,630000,'22.171','25.038'),(630000,650000,'24.928','25.309'),(650000,652000,'25.218','25.372'),(652000,653000,'25.363','25.378')]:
        ub=(F('.303')+alpha2*high**2+F('1e-6'))**2
        lb=F('.499')*(4*log_iv(low)[0]-l_hi-2)
        check(f'paired outward upper [{low},{high}]',ub<F(upper))
        check(f'paired outward lower [{low},{high}]',lb>F(lower))
        check(f'paired negative sign [{low},{high}]',F(upper)<F(lower))
        improved_margins.append({'k':[low,high],'S2_over_X_upper':upper,'J_over_X_lower':lower,'margin':str(F(lower)-F(upper))})
    return {'status':'passed','count':len(checks),'checks':checks,'finite_sign_endpoint':653000,'prior_block_certificates':margins,'block_certificates':improved_margins,'rounded_display_only':{'A_upper':float(A_hi),'KB_upper':float(KB),'K65536_upper':float(K),'tail_upper':float(TH)},'scope':'Exact rational comparisons. Finite sign results use the published finite-height verification and zero-count theorem. Infinite-scale constants use RH.'}

if __name__=='__main__':
    print(json.dumps(certify(),indent=2,ensure_ascii=False))
