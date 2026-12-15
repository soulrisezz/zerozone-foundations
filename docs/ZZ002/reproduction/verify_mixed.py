"""Reproducible exact witnesses and separately labelled numerical diagnostics.
Theorems: optimal mixed-channel design, diagonal energy dual, local residual.
No numerical experiment is used as a proof of an infinite arithmetic bound.
"""
from fractions import Fraction as F
from random import Random
from collections import Counter
from itertools import combinations
from pathlib import Path
import json, csv, sys, math, platform
import numpy as np
import scipy
from scipy.linalg import eigh
from scipy.optimize import minimize_scalar
from scipy.fft import dst, idct, dct
import sympy as sp
ROOT=Path(__file__).resolve().parent
rng=Random(20261215)
counts=Counter()
def check(key, v):
    assert v, key
    counts[key]+=1

def exact_design(lam,E,Q,eps2,m):
    assert all(lam[i]>=lam[i+1] for i in range(len(lam)-1))
    t=E*Q/eps2
    ell=min(m,t.numerator//t.denominator)
    a=(lam+[F(0)])[ell]
    s=sum(max(F(0),l-a) for l in lam)
    b=s/Q
    p=[Q*max(F(0),l-a)/s if s else F(0) for l in lam]
    return a,b,p,E*a+eps2*b

def lp_vertices(lam,p,E,eps2):
    """Independent exact LP vertex enumeration on squared amplitudes."""
    vals=[F(0)]
    n=len(lam)
    for i in range(n):
        x=min(E,eps2/p[i]) if p[i] else E
        vals.append(lam[i]*x)
    for i,j in combinations(range(n),2):
        if p[i]==p[j]:continue
        x=(eps2-p[j]*E)/(p[i]-p[j]);y=E-x
        if x>=0 and y>=0:
            vals.append(lam[i]*x+lam[j]*y)
    return max(vals)

cases=0
for n in range(1,10):
    for trial in range(80):
        lam=sorted([F(rng.randrange(0,41),rng.randrange(1,8)) for i in range(n)],reverse=True)
        E=F(rng.randrange(1,21),rng.randrange(1,8));Q=F(rng.randrange(1,31),rng.randrange(1,8));eps2=F(rng.randrange(1,41),rng.randrange(1,8));m=rng.randrange(n+1)
        # Include integer t, floor/ceiling and flat spectra deliberately.
        if trial%8==0: eps2=E*Q/F(1+trial%10)
        if trial%11==0: lam=[F(trial%3)]*n
        a,b,p,R=exact_design(lam,E,Q,eps2,m)
        check('rank_constraint',sum(x>0 for x in p)<=m)
        check('trace_budget',sum(p)<=Q)
        check('Loewner_diagonal',all(a+b*pi>=li for pi,li in zip(p,lam)))
        amin=(lam+[F(0)])[m]
        V=min(E*q+eps2/Q*sum(max(F(0),l-q) for l in lam) for q in set(lam+[F(0)]) if q>=amin)
        check('breakpoint_optimum',V==R)
        check('independent_LP_vertices',lp_vertices(lam,p,E,eps2)==R)
        # Alternative diagonal allocations, not used as the general proof.
        for _ in range(3):
            I=rng.sample(range(n),m); palt=[F(0)]*n
            if I:
                vs=[F(rng.randrange(1,13)) for i in I]; total=sum(vs)
                for i,v in zip(I,vs):palt[i]=Q*v/total
            check('diagonal_competitor',lp_vertices(lam,palt,E,eps2)>=R)
        # Invert target error for a genuinely nontrivial achievable range.
        if amin<lam[0]:
            Rtarget=E*(amin+lam[0])/2
            cost=eps2*min(sum(max(F(0),l-q) for l in lam)/(Rtarget-E*q) for q in set(lam+[F(0)]) if amin<=q<Rtarget/E)
            check('inverse_cost_attainment',exact_design(lam,E,cost,eps2,m)[3]==Rtarget)
            check('strictly_lower_cost_fails',exact_design(lam,E,cost*F(999,1000),eps2,m)[3]>Rtarget)
        cases+=1

# Construct exact witnesses for both signed energy extrema. All amplitudes
# and measurement gains are rational; their budgets are the attained ones.
for it in range(240):
    n=1+it%8; sig=1 if it%2 else -1
    lam=[F(rng.randrange(0,19),3) for i in range(n)]
    g=[F(rng.randrange(1,9),3) for i in range(n)]
    p=[v*v for v in g]
    z=[F(rng.randrange(1,9),5) for i in range(n)]
    al=F(8)+max(lam);be=F(rng.randrange(1,8),4)
    den=[al+be*pi-sig*li for pi,li in zip(p,lam)]
    y=[di*zi/(be*gi) for di,zi,gi in zip(den,z,g)]
    E=sum(zi*zi for zi in z);eps2=sum((gi*zi-yi)**2 for gi,zi,yi in zip(g,z,y))
    objective=sig*sum(li*zi*zi for li,zi in zip(lam,z))
    dual=al*E+be*(eps2-sum(yi*yi for yi in y))+sum(be*be*pi*yi*yi/di for pi,yi,di in zip(p,y,den))
    check('energy_dual_attainment',objective==dual)
    check('energy_denominator_positive',all(di>0 for di in den))
    # Real signs and complex quarter-turns: energy unchanged, aligned real
    # amplitude minimizes mismatch. (Use rational real/imaginary parts.)
    for gi,zi,yi in zip(g,z,y):
        baseline=(gi*zi-yi)**2
        check('phase_alignment_negative',(gi*zi+yi)**2>=baseline)
        check('phase_alignment_imaginary',(gi*zi)**2+yi*yi>=baseline)
# Degenerate observations and energy endpoints.
check('degenerate_exact_no_data',lp_vertices([F(4),F(1)],[F(0),F(0)],F(3),F(0))==12)
check('zero_target',exact_design([F(0),F(0)],F(2),F(3),F(4),2)[3]==0)

# Exact path Green matrix; no trigonometric floating point required.
for M in range(2,31):
    n=M-1
    green=[[F(min(i,j)*(M-max(i,j)),M) for j in range(1,M)] for i in range(1,M)]
    for i in range(n):
        for j in range(n):
            check('path_inverse_exact',2*green[i][j]-(green[i-1][j] if i else 0)-(green[i+1][j] if i+1<n else 0)==(i==j))
    check('path_trace_exact',sum(green[i][i] for i in range(n))==F(M*M-1,6))

# Exact local-resolvent equality at a prescribed t; independent dual check.
for it in range(90):
    n=2+it%4
    A=sp.Matrix([[rng.randrange(-4,5) for j in range(n)] for i in range(n-1)])
    G=A.T*A;t=sp.Rational(1+it%7,3);v=sp.eye(n)[:,it%n];H=sp.eye(n)+t*G
    c=H.inv()*v; E=(c.T*c)[0];eps2=(c.T*G*c)[0]
    val=(v.T*c)[0]**2;bound=(E+t*eps2)*(v.T*H.inv()*v)[0]
    check('local_resolvent_attainment',sp.simplify(val-bound)==0)
    for u in (sp.Rational(0),t/2,t*2):
        other=(E+u*eps2)*(v.T*(sp.eye(n)+u*G).inv()*v)[0]
        check('local_resolvent_competitor',other>=val)
for T in range(3,40):
    # A_T diagonal model, weak direction moves with cutoff.
    Gdiag=[F(1)]*(T-1)+[F(1,T**4)]
    eps2=F(1,T**2)
    check('local_vs_global',eps2/min(Gdiag)==T*T and eps2/Gdiag[0]<F(1,T))

# Exact strict advantage over any one coordinate-difference channel at M=4.
# Work in the complex Fourier-coordinate model (not single-real-channel counting).
K=sp.Matrix([[-1,1,0,0],[-1,0,1,0],[-1,0,0,1]])
K=K.T*sp.diag(sp.Rational(1,2),sp.Rational(1,4),sp.Rational(1,2))*K
pchar=sp.factor(K.charpoly().as_expr());lamchar=K.charpoly().gen
check('cyclic_M4_spectrum',sp.expand(pchar-lamchar*(lamchar-sp.Rational(1,2))*(lamchar**2-2*lamchar+sp.Rational(1,2)))==0)
for j,vec in [(1,[-2,-2,1,3]),(2,[-1,1,-1,1]),(3,[-2,3,1,-2])]:
    v=sp.Matrix(vec);val=(v.T*K*v)[0]/(v.T*v)[0]
    check('coordinate_null_witness',vec[0]==vec[j] and val>=(sp.Rational(59,72)))
check('strict_mixed_advantage',14**2>2*9**2) # 59/72 > (5+sqrt(2))/8.

# Numerical diagnostics (not interval certificates).
max_spec_error=0.;max_recon_error=0.;max_risk_error=0.;max_decoder_excess=-1.;num_count=0
for M in [2,3,4,5,8,16,32,64,128,257,1024]:
    k=np.arange(1,M); lam=1/(4*np.sin(np.pi*k/(2*M))**2)
    if M<=128:
        w=1/(4*np.sin(np.pi*np.arange(1,M)/M)**2)
        V=np.c_[-np.ones(M-1),np.eye(M-1)]
        vals=np.linalg.eigvalsh((V.T*w)@V)[::-1][:-1]
        er=np.max(np.abs(vals-lam))/lam[0];assert er<1e-11
        max_spec_error=max(max_spec_error,float(er))
    for trial in range(12):
        x=np.array([rng.gauss(0,1) for i in range(M)])
        # Include complex input as two real transforms.
        if trial%2:x=x+1j*np.array([rng.gauss(0,1) for i in range(M)])
        coeff=dst(x[1:],type=1,norm='ortho')
        target=np.cumsum(x);target-=target.mean()
        yy=np.zeros(M,dtype=x.dtype);yy[1:]=-np.sqrt(lam)*coeff
        out=idct(yy,type=2,norm='ortho')
        er=np.linalg.norm(out-target)/max(1,np.linalg.norm(target));assert er<1e-11
        max_recon_error=max(max_recon_error,float(er))
        E=float(np.vdot(x,x).real);Q=1.+trial;eps2=E*Q/(0.4+trial*1.8);m=min(M-1,1+trial)
        t=E*Q/eps2;ell=min(m,math.floor(t));ll=np.r_[lam,0.];a=float(ll[ell]);pp=np.maximum(lam-a,0);sm=float(pp.sum());b=sm/Q
        p=Q*pp/sm if sm else np.zeros(M-1); R=a*E+b*eps2
        e=np.array([rng.gauss(0,1) for i in range(M-1)],dtype=x.dtype)
        if trial%2:e=e+1j*np.array([rng.gauss(0,1) for i in range(M-1)])
        e*=math.sqrt(eps2)/np.linalg.norm(e); h=np.sqrt(p)*coeff+e
        zh=np.divide(b*np.sqrt(p)*h,a+b*p,out=np.zeros(M-1,dtype=x.dtype),where=(a+b*p)>0)
        err=float(np.sum(lam*np.abs(zh-coeff)**2));assert err<=R+1e-9*max(1,R)
        max_decoder_excess=max(max_decoder_excess,float(err/R-1) if R>0 else 0.)
        num_count+=1

# Same model, same prior, noise and trace budget; compare selected difference
# channels (equal allocation, not globally optimized) with unrestricted design.
rows=[]
for M in [4,8,16,32,64,128]:
    w=1/(4*np.sin(np.pi*np.arange(1,M)/M)**2);V=np.c_[-np.ones(M-1),np.eye(M-1)]
    K=(V.T*w)@V; lam=1/(4*np.sin(np.pi*np.arange(1,M)/(2*M))**2)
    for m in [1,min(4,M-1),min(12,M-1)]:
        E=1.;Q=16.;eps2=1.;t=E*Q/eps2;ell=min(m,math.floor(t));a=np.r_[lam,0.][ell];sm=np.maximum(lam-a,0).sum();R=E*a+eps2/Q*sm
        ix=np.argsort(-w,kind='stable')[:m];A=np.sqrt(Q/(2*m))*V[ix,:];G=A.T@A
        def risk(beta):return E*max(0.,float(np.linalg.eigvalsh(K-beta*G)[-1]))+eps2*beta
        mx=float(lam[0])*E/eps2
        opt=minimize_scalar(risk,bounds=(0,mx),method='bounded',options={'xatol':1e-12})
        Rc=min(risk(0),risk(mx),risk(opt.x));assert Rc>=R-1e-7*max(1,R)
        rows.append(dict(M=M,m=m,E=E,Q=Q,delta2=eps2,mixed_radius_squared=float(R),coordinate_difference_equal_cost_radius_squared=float(Rc),coordinate_to_mixed=float(Rc/R),scope='numerical fixed-set equal-allocation comparison'))
with (ROOT/'mixed_design_comparison.csv').open('w',newline='') as f:
    wr=csv.DictWriter(f,fieldnames=rows[0]);wr.writeheader();wr.writerows(rows)
scales=[]
for M in [256,1024,4096,16384,65536]:
    t=math.sqrt(M);lam=1/(4*np.sin(np.pi*np.arange(1,M)/(2*M))**2)
    for case,power in [('rank_limited',.3),('balanced',.5),('precision_limited',.8)]:
        m=max(1,min(M-1,round(t**power)));ell=min(m,int(t));a=np.r_[lam,0.][ell];R=(1-ell/t)*a+lam[:ell].sum()/t
        scales.append(dict(M=M,t=t,regime=case,m=m,ell=ell,R=float(R),scaled_R=float(R*t/M**2)))
with (ROOT/'mixed_scale_diagnostics.csv').open('w',newline='') as f:
    wr=csv.DictWriter(f,fieldnames=scales[0]);wr.writeheader();wr.writerows(scales)
result={'status':'PASS','seed':20261215,'environment':{'python':platform.python_version(),'numpy':np.__version__,'scipy':scipy.__version__,'sympy':sp.__version__},'exact_assertions_by_group':dict(counts),'exact_assertions_total':sum(counts.values()),'rational_design_cases':cases,'diagonal_signed_endpoint_witnesses':240,'local_resolvent_witnesses':90,'numeric':{'transform_and_decoder_cases':num_count,'maximum_relative_spectral_error':max_spec_error,'maximum_relative_reconstruction_error':max_recon_error,'maximum_normalized_decoder_excess':max_decoder_excess,'comparison_rows':len(rows),'scale_rows':len(scales)},'limitations':['numeric diagnostics are floating point','no physical sensor benchmark','no formal proof kernel replay','no unconditional RH or actual zero-residual identity proved']}
(ROOT/'mixed_verification.json').write_text(json.dumps(result,indent=2))
print(json.dumps(result,indent=2))
