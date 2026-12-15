#!/usr/bin/env python3
"""Finite reproduction of unified Fourier theorems. Exact algebra and finite floating-point diagnostics are distinct; no infinite-scale proof is asserted."""
import itertools, json, math, csv, sys
from pathlib import Path
from fractions import Fraction as Q
import numpy as np
import sympy as sp
from scipy.optimize import brentq
OUT=Path(__file__).parent
rng=np.random.default_rng(20261214)
summary={}
# Exact identities, constants and rational threshold cases.
u,t,b,z,R,w,q=sp.symbols('u t b z R w q', real=True)
assert sp.expand(w*(z-b)**2-t*z*z-b*b*t*w/(t-w)+(t-w)*(z+w*b/(t-w))**2).simplify()==0
assert sp.expand(w*(z-b)**2-(w+q)*(z-w*b/(w+q))**2-b*b*q*w/(w+q)+q*z*z).simplify()==0
pieces=[(8*u-2,sp.Rational(1,4),sp.Rational(1,2)),(5-6*u,sp.Rational(1,2),sp.Integer(1)),(u-2,sp.Integer(1),sp.Integer(2))]
assert sum(sp.integrate(f,(u,a,c)) for f,a,c in pieces)==0
assert sum(sp.integrate(sp.diff(f,u)**2,(u,a,c)) for f,a,c in pieces)==35
assert sum(sp.integrate(sp.diff(f,u),(u,a,c)) for f,a,c in pieces)==0
assert sum(sp.integrate(abs(sp.diff(f,u))*u**(-sp.Rational(1,2)),(u,a,c)) for f,a,c in pieces).simplify()==2+4*sp.sqrt(2)
s=sp.symbols('s',positive=True)
W=sum(sp.diff(f,u)*(c**(s+1)-a**(s+1))/(s+1)+f.subs(u,0)*(c**s-a**s)/s for f,a,c in pieces)
assert sp.factor(sp.simplify(sp.expand_power_base((W+(2**s-2)*(2**(s+1)-1)*(2**s-1)/(2**(2*s)*s*(s+1)))*s*(s+1),force=True)))==0
summary['symbolic_identities']=7

def psd_exact(M):
    return all(M.extract(idx,idx).det()>=0 for n in range(1,M.rows+1) for idx in itertools.combinations(range(M.rows),n))
exact=0
for weights in ([1,2,4],[1,3,3],[2,4,7]):
  for lam in (Q(1,2),Q(2)):
    for mask in range(1<<len(weights)):
      al=[-lam*w if mask>>j&1 else Q(w) for j,w in enumerate(weights)]
      for C in map(Q,[0,1,3,5,9]):
        d=sp.diag(*[C-a for a in al]); v=sp.Matrix(al)
        A=sp.BlockMatrix([[sp.Matrix([[C-sum(al)]]),v.T],[v,d]]).as_explicit()
        hidden=[w for j,w in enumerate(weights) if not mask>>j&1]
        pred=(C>=0) if not hidden else C>max(hidden) and (C-sum(al)-sum(a*a/(C-a) for a in al))>=0
        assert psd_exact(A)==pred,(weights,mask,C)
        exact+=1
summary['exact_rational_psd_cases']=exact

def secular(weights,mask,lam=math.pi**2/2,eta=1.):
    ws=np.asarray(weights,float); mask=np.asarray(mask,bool)
    if np.all(mask):return 0.
    al=np.where(mask,-lam*ws,ws); bh=np.max(ws[~mask]); lo=np.nextafter(bh,np.inf)
    def F(C):return eta*C-np.sum(al)-np.sum(al*al/(C-al))
    hi=max(lo*2,2*np.sum(ws)/min(1,eta)+1)
    while F(hi)<0:hi*=2
    return brentq(F,lo,hi,xtol=1e-12)

def matrix_eig(weights,mask,lam,eta):
    w=np.array(weights); al=np.where(mask,-lam*w,w); n=len(w)
    M=np.zeros((n+1,n+1));M[0,0]=sum(al)/eta;M[0,1:]=M[1:,0]=-al/math.sqrt(eta);M[1:,1:]=np.diag(al)
    return np.linalg.eigvalsh(M)[-1]
num=0; maxrel=0; selection_checks=0
for n in range(3,8):
  for _ in range(5):
    w=np.sort(rng.integers(1,50,n))[::-1].astype(float); lam=float(rng.uniform(.1,5));eta=float(rng.uniform(.3,3))
    for m in range(n+1):
      best=secular(w,np.arange(n)<m,lam,eta)
      for sel in itertools.combinations(range(n),m):
        mask=np.isin(np.arange(n),sel);c=secular(w,mask,lam,eta); eig=matrix_eig(w,mask,lam,eta)
        maxrel=max(maxrel,abs(c-eig)/max(1,abs(eig)));assert np.isclose(c,eig,rtol=2e-11,atol=1e-10)
        assert c>=best-1e-8;num+=1;selection_checks+=1
summary['numeric_secular_eigenvalue_cases']=num;summary['numeric_selection_comparisons']=selection_checks;summary['max_relative_or_scaled_eigenvalue_error']=maxrel

def interval(w,b,R):
    w=np.asarray(w,float);h=len(w)
    if not h:return 0.,0.,np.zeros(0),np.zeros(0)
    if R==0:return b*b*sum(w),b*b*sum(w),np.zeros(h),np.zeros(h)
    if b==0:
        z=np.zeros(h); z[np.argmax(w)]=math.sqrt(R);return 0.,R*max(w),np.zeros(h),z
    g=lambda t:b*b*np.sum((w/(t-w))**2)-R
    lo=np.nextafter(max(w),np.inf);hi=max(2*lo,lo+1)
    while g(hi)>0:hi*=2
    t=brentq(g,lo,hi,xtol=1e-12); zu=-w*b/(t-w)
    U=t*R+b*b*np.sum(t*w/(t-w))
    if R>=h*b*b:D=0.;zd=np.full(h,b)
    else:
        f=lambda q:b*b*np.sum((w/(q+w))**2)-R
        hi=max(w)
        while f(hi)>0:hi*=2
        q=brentq(f,0.,hi,xtol=1e-12);zd=w*b/(w+q);D=b*b*np.sum(q*w/(q+w))-q*R
    return D,U,zd,zu
attain=0;balltests=0
for _ in range(160):
    h=int(rng.integers(1,10));w=rng.uniform(.1,10,h);b=float(rng.uniform(.1,3));R=float(rng.uniform(.05,25))
    D,U,zd,zu=interval(w,b,R); f=lambda z:np.sum(w*abs(z-b)**2)
    assert np.dot(zu,zu)<=R+1e-8 and np.dot(zd,zd)<=R+1e-8
    assert np.isclose(f(zu),U,rtol=1e-10,atol=1e-9) and np.isclose(f(zd),D,rtol=1e-10,atol=1e-9)
    attain+=2
    for j in range(30):
        z=rng.normal(size=h)+1j*rng.normal(size=h);z*=math.sqrt(R)*rng.random()**(1/(2*h))/np.linalg.norm(z)
        assert D-1e-8<=f(z)<=U+1e-8;balltests+=1
for w,b,R in [([4.],2.,1.),([1.,3.],0.,2.),([1.,3.],2.,0.),([],1.,4.)]:
    D,U,zd,zu=interval(w,b,R);assert D<=U
assert np.allclose(interval([4],2,1)[:2],[4,36])
summary['conditional_endpoint_witnesses']=attain;summary['random_ball_checks']=balltests;summary['degenerate_or_scalar_examples']=4

# Actual primes and von Mangoldt coefficients; analytic integration on event intervals
maxn=4*2048
isp=np.ones(maxn+1,dtype=bool);isp[:2]=False
for p in range(2,int(math.sqrt(maxn))+1):
    if isp[p]:isp[p*p::p]=False
prime=np.zeros(maxn+1); vm=np.zeros(maxn+1)
for p in np.flatnonzero(isp):
    prime[p]=math.log(p);k=int(p)
    while k<=maxn:vm[k]=math.log(p);k*=int(p)

def block(F,a,M):
    xs=np.arange(a,a+M);y=F[xs]-xs; ar=F[xs]-F[xs-1]-1
    B=np.fft.fft(ar);j=np.arange(1,M);weights=1/(4*np.sin(np.pi*j/M)**2);P=np.sum(weights*abs(B[1:]-B[0])**2)
    mean=y.mean()-.5; V=np.sum((y-y.mean())**2)+M/12
    assert np.isclose(V,P/M+M/12,rtol=1e-11,atol=1e-9)
    return V,mean,P,B,weights

def parts(Y,coef):
    # In each event interval, S(X)=A+B/X. Evaluate via prefix sums.
    c=np.cumsum(coef);d=np.cumsum(coef*np.arange(len(coef)));breaks={float(Y),float(2*Y)}
    for n in np.flatnonzero(coef):
        for x in (n/2,n,2*n,4*n):
            if Y<x<2*Y:breaks.add(float(x))
    pts=sorted(breaks);plus=minus=energy=0.
    for lo,hi in zip(pts,pts[1:]):
        mid=(lo+hi)/2;A=B=0.
        for low,high,sl,ic in ((.25,.5,8,-2),(.5,1,-6,5),(1,2,1,-2)):
            a=int(math.ceil(low*mid)); b=int(math.floor(high*mid));
            if a<=b:
                A+=ic*(c[b]-c[a-1]);B+=sl*(d[b]-d[a-1])
        cuts=[lo,hi]
        if A!=0 and lo<-B/A<hi:cuts=[lo,-B/A,hi]
        for l,h in zip(cuts,cuts[1:]):
            z=A*(h-l)+B*math.log1p((h-l)/l)
            if A+B/((l+h)/2)>=0:plus+=max(0,z)
            else:minus+=max(0,-z)
        # integral of (A X+B)^2 using midpoint to avoid cancellation
        dx=hi-lo;energy+=dx*(A*mid+B)**2+A*A*dx**3/12
    return plus,minus,energy

def min_count(weights,tau,lam):
    ids=np.argsort(-weights,kind='stable'); ws=weights[ids]; n=len(ws)
    def feasible(m):
        if m==n:return True
        if tau<=ws[m]:return False
        return np.sum(ws[m:]/(tau-ws[m:]))-np.sum(lam*ws[:m]/(tau+lam*ws[:m]))<=1
    l=0;h=n
    while l<h:
        m=(l+h)//2
        if feasible(m):h=m
        else:l=m+1
    assert feasible(l) and (l==0 or not feasible(l-1));return l,ids[:l]
rows=[]; error=0; c0=2*(math.sqrt(2)-1)*math.sqrt(35)
lam=math.pi**2/2
for name,coef in [('theta',prime),('psi',vm)]:
    F=np.cumsum(coef)
    for Y in [8,16,32,64,128,256,512,1024,2048]:
        M=15*Y//4;V,mean,P,B,w=block(F,Y//4,M)
        joined=0.
        for N in [Y//4,Y//2,Y,2*Y]:
            v,d,_,_,_=block(F,N,N);joined+=v+N*(d-mean)**2
        error=max(error,abs(V-joined)/max(1,V));assert np.isclose(V,joined,rtol=1e-11,atol=1e-9)
        pp,mm,EE=parts(Y,coef); assert pp<=c0*math.sqrt(Y*V)+1e-7 and mm<=c0*math.sqrt(Y*V)+1e-7
        assert EE<=52.5*Y*Y*V+1e-6
        E=np.sum(abs(B)**2);assert E/M<=M+8*math.log(2)*Y*math.log(4*Y)+1e-7
        tau=Y/math.log(4*Y);m,ids=min_count(w,tau,lam);L=np.sum(w[ids]*abs(B[1:][ids]-B[0])**2)
        assert P<=(1+lam)*L+tau*E+1e-6
        rows.append(dict(function=name,Y=Y,M=M,centered_energy=V,joined_energy=joined,P=P,input_energy=E,observed_indices=m,observed_energy=L,J_plus=pp,J_minus=mm,weighted_quadratic=EE,bridge_bound=c0*math.sqrt(Y*V)))
with (OUT/'prime_examples.csv').open('w',newline='') as f:
    writer=csv.DictWriter(f,fieldnames=list(rows[0]));writer.writeheader();writer.writerows(rows)
root=brentq(lambda a:math.log((a+1)/(a-1))-2*math.sqrt(lam)*math.atan(a/math.sqrt(lam)),1+1e-12,5.)
summary.update({'actual_arithmetic_block_cases':len(rows),'Y_max':2048,'max_relative_join_error':error,'bridge_constant':c0,'kappa_lambda':root/math.pi,'long_block_coefficient':15*root/(4*math.pi),'python':sys.version.split()[0],'numpy':np.__version__,'sympy':sp.__version__,'status':'PASS_FINITE_CHECKS_ONLY','RH_uniform_arithmetic_bound_proved':False})
(OUT/'verification.json').write_text(json.dumps(summary,indent=2))
print(json.dumps(summary,indent=2))
