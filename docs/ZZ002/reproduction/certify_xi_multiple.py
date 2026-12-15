"""Rigorous dyadic interval arithmetic (Python integers only).
Certifies a simple real zero of Xi via Rouché. No zeta oracle.
See manuscript for analytic quadrature/tail bounds.
"""
from fractions import Fraction as F
import json, math
from pathlib import Path
P=160; B=1<<P
class I:
    __slots__=('l','h')
    def __init__(self,l,h=None,raw=False):
        if raw: self.l,self.h=int(l),int(h);return
        a=F(l); b=a if h is None else F(h)
        self.l=a.numerator*B//a.denominator
        self.h=-((-b.numerator*B)//b.denominator)
    @staticmethod
    def raw(l,h):return I(l,h,True)
    def __add__(self,o):
        o=cast(o);return I.raw(self.l+o.l,self.h+o.h)
    __radd__=__add__
    def __neg__(self):return I.raw(-self.h,-self.l)
    def __sub__(self,o):return self+-cast(o)
    def __rsub__(self,o):return cast(o)+-self
    def __mul__(self,o):
        o=cast(o); v=[self.l*o.l,self.l*o.h,self.h*o.l,self.h*o.h]
        return I.raw(min(v)//B,-((-max(v))//B))
    __rmul__=__mul__
    def __truediv__(self,o):
        o=cast(o);assert o.l>0 or o.h<0
        recip=I.raw(B*B//o.h,-((-B*B)//o.l))
        return self*recip
    def widen(self,k):return I.raw(self.l-k,self.h+k)
    def bounds(self):return [F(self.l,B),F(self.h,B)]
    def decimal(self,n=20):
        d=10**n
        a=self.l*d//B;b=-((-self.h*d)//B)
        def s(v):return ('-' if v<0 else '')+str(abs(v)//d)+'.'+str(abs(v)%d).zfill(n)
        return [s(a),s(b)]
def cast(x):return x if isinstance(x,I) else I(x)
def arctan_inv(q,N=80):
    # First omitted term bounds alternating remainder.
    a=sum((F((-1)**k,(2*k+1)*q**(2*k+1)) for k in range(N)),F(0))
    b=a+F((-1)**N,(2*N+1)*q**(2*N+1))
    return I(min(a,b),max(a,b))
PI=16*arctan_inv(5)-4*arctan_inv(239)
assert PI.l>3*B and PI.h<4*B
# Taylor remainder at |x|<=1/2 after 48 terms <=2*(1/2)^49/49! < 2^-160.
assert F(2,2**49*math.factorial(49)) < F(1,B)
def exp_endpoint(x):
    if x<=-P*B: return I.raw(0,1) # e>2
    k=0
    while abs(x)>B//2*(1<<k): k+=1
    z=I(F(x,B*(1<<k)))
    s=term=I(1)
    for j in range(1,49):
        term=term*z/j; s=s+term
    s=s.widen(1)
    for _ in range(k):s=s*s
    return s
def exp(x):
    x=cast(x);return I.raw(exp_endpoint(x.l).l,exp_endpoint(x.h).h)
# cos/sin terms through j=48, Taylor error < 2^-160 on |z|<=4.
assert F(4**97,math.factorial(97))<F(1,B)
assert F(4**98,math.factorial(98))<F(1,B)
def trig(x):
    # Arbitrary integer multiple of 2*pi; no correctness assumption about rounding of quotient.
    x=cast(x); k=(x.l+x.h+2*(PI.l+PI.h)//2)//(2*(PI.l+PI.h))
    z=x-2*k*PI
    assert max(abs(z.l),abs(z.h))<=4*B
    zz=-(z*z);ct=cs=I(1);st=ss=z
    for j in range(1,49):
        ct=ct*zz/((2*j-1)*(2*j));cs=cs+ct
        st=st*zz/((2*j)*(2*j+1));ss=ss+st
    return cs.widen(1),ss.widen(1)
def nc_weights(k):
    # exact Lagrange quadrature on [0,1], k equispaced nodes
    out=[]
    nodes=[F(j,k-1) for j in range(k)]
    for j,x in enumerate(nodes):
        p=[F(1)];d=F(1)
        for l,y in enumerate(nodes):
            if l==j: continue
            d*=x-y; pn=[F(0)]*(len(p)+1)
            for i,v in enumerate(p):pn[i]-=y*v;pn[i+1]+=v
            p=pn
        out.append(sum((v/F(i+1) for i,v in enumerate(p)),F(0))/d)
    for j in range(k):assert sum((w*x**j for w,x in zip(out,nodes)),F(0))==F(1,j+1)
    return out
def f_theta(u):
    a=PI*exp(2*u)
    return exp(u/2)*sum((exp(-n*n*a) for n in range(1,5)),I(0))
def main():
    # Common analytic estimates for all three real centers <26.
    for x, bound in [(F(17,16),3),(F(26,8),32)]:
        assert exp(x).h < bound*B
    assert exp(4).l > 50*B
    assert exp(F(-1,4)).l > F(3,4)*B
    assert exp(3).l > 8*B
    assert exp(2).l > 4*B
    h=F(1,64); k=24; panels=128; w=nc_weights(k)
    W=[F(0)]*(panels*(k-1)+1)
    for p in range(panels):
        for j,v in enumerate(w): W[p*(k-1)+j]+=h*v
    nodes=[F(j,64*(k-1)) for j in range(len(W))]
    WF=[v*f_theta(u) for v,u in zip(W,nodes)]
    # Cauchy bound on radius 1/8 disks: |f_4|<1, |cos(tz)|,|sin(tz)|<32, |z|<3.
    e0=F(64,8**k)+F(1,2**68);e1=F(192,8**k)+F(1,2**68)
    a=F(11,2)-F(1,10000)
    second=F(4,7)/a+F(8*26,7)/a**2+F(2,7)*(26**2+F(1,4))*2/a**3
    assert second<4
    reports=[]
    for center in ['14.13472514','21.02203964','25.01085758']:
        t=F(center);rad=F(1,10**8)
        assert t+rad<26 and rad<F(1,10000)
        I0=I(0);I1=I(0)
        for u,v in zip(nodes,WF):
            co,si=trig(t*u);I0=I0+v*co;I1=I1+v*u*si
        I0=I0+I(-e0,e0);I1=I1+I(-e1,e1)
        xi=F(1,2)-2*(t*t+F(1,4))*I0
        dx=-4*t*I0+2*(t*t+F(1,4))*I1
        assert dx.h<0 or dx.l>0
        xabs=max(abs(xi.l),abs(xi.h));dmin=min(abs(dx.l),abs(dx.h))
        left=F(xabs,B)+2*rad*rad;right=F(dmin,B)*rad
        assert left<right
        report={'center':center,'radius':str(rad),'quadrature_I0':I0.decimal(26),'quadrature_I1':I1.decimal(26),'Xi_center':xi.decimal(24),'Xi_derivative':dx.decimal(24),'Rouche_left_upper':I(left).decimal(26)[1],'Rouche_right_lower':I(right).decimal(26)[0],'root_real_interval':[str(t-rad),str(t+rad)],'simple_real_zero_in_disk':True}
        reports.append(report);print(json.dumps(report,indent=2),flush=True)
    report={'arithmetic':'Python integer dyadic outward intervals; Fraction quadrature','precision_bits':P,'panels':panels,'nodes_per_panel':k,'distinct_nodes':len(W),'theta_terms':4,'second_derivative_upper_rational':str(second),'root_count_certified':len(reports),'disks':reports,'first_zeros_or_global_RH_certified':False}
    Path(__file__).with_name('xi_certificates.json').write_text(json.dumps(report,indent=2)+'\n')
if __name__=='__main__':main()
