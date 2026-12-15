"""Finite checks for ZEROZONE P07, P02, P03, P04, P05. Python 3.10+, no dependencies.

These checks use exact rational arithmetic. The P02 identity uses formal
symbols for log(m), and the P03 test squares positive quantities.
"""
from fractions import Fraction as Q
from itertools import product

def kernel(x):
    return (max(0,1-x)**2 - Q(3,4)*max(0,1-2*x)**2
            + Q(1,8)*max(0,1-4*x)**2)

def relative_sign():
    for b in range(1,9):
        d = Q(1,2**b)
        for a in range(1,30):
            for m in range(a):
                r=Q(a-m,a+m)
                extremes=[]
                for i,j in product((-1,1), repeat=2):
                    y,z=a*(1+i*d),m*(1+j*d)
                    extremes.append(y-z-d*(y+z))
                assert min(extremes) == (1-d)**2*a-(1+d)**2*m
                assert (min(extremes)>0)==(r>2*d/(1+d*d))
    assert 9*(1-Q(1,16))**2-7*(1+Q(1,16))**2==Q(1,128)
    print('P07   3,480 pairs of masses and precisions, all sign thresholds agree')

def prefix_moments():
    X,D=144,18
    J=(X-1)//(D+1)
    t={j:(X-1)//j for j in range(2,J+1)}
    assert tuple(t.values())==(71,47,35,28,23,20)
    # Use a coefficient vector indexed by m to compare the multipliers of log m.
    parts={1:Q(1),2:-Q(3,4),4:Q(1,8)}
    for d in range(D+1,X+1):
        for m in range(2,J+1):
            grouped=sum(c*(1-Q(k*m*d,X))**2 for k,c in parts.items()
                        if k*m<=J and d<=t[k*m])
            assert grouped==kernel(Q(d*m,X))
    v=[Q(i,3) for i in (1,-3,3,-1)]
    for j,s in t.items():
        for k in range(D,X+1):
            q=[sum(w*(s+a)**e for a,w in enumerate(v) if s+a<=k)
               for e in range(3)]
            assert any(q)==(s<=k<=s+2)
        for m in range(2,J+1):
            actual=sum(w*kernel(Q(m*(s+a),X)) for a,w in enumerate(v))
            expected=parts.get(Q(j,m),0)*Q(1,3)*(1-Q(j*s,X))**2
            assert actual==expected
    assert Q(1,3)*(1-Q(7*t[7],X))**2==Q(1,3888)
    print('P02   756 coefficient identities and all six third-difference witnesses agree')

def odd_primes():
    x2,y2=Q(4,243),Q(16,3125)
    gap=Q(1,36)-x2-y2
    assert gap>0 and gap**2<4*x2*y2
    print('P03   Euclidean norm < 1/6 < sum, by squaring positive quantities')

def precision_allocation():
    X=64
    weights={}
    for p in (2,3,5,7):
        a=0
        y=p*p
        while y<=X:
            a+=kernel(Q(y,X))
            y*=p
        weights[p]=a
    assert [w*4096 for w in weights.values()]==[5632,2830,1374,225]
    alloc={p:0 for p in weights}
    choices=[]
    for B in range(14):
        radius=sum(weights[p]/2**alloc[p] for p in weights)
        brute=min(sum(w/2**i for w,i in zip(weights.values(),(x,y,z,B-x-y-z)))
                  for x in range(B+1) for y in range(B+1-x) for z in range(B+1-x-y))
        assert radius==brute
        if B==3:
            assert choices==[2,3,2] and radius==Q(4422,4096)
        p=max(weights,key=lambda p:weights[p]/2**alloc[p])
        choices.append(p)
        alloc[p]+=1
    print('P04   weighted corrections at X=64 and 14 exhaustive allocation minima agree')

def uniform_prefix():
    # Tail bound via telescoping, valid for q=2.
    for J in range(3,40):
        for k in range(J-1,120):
            assert Q(1,k*k) <= Q(1,k-1)-Q(1,k)
        assert sum(Q(1,k*k) for k in range(J-1,120))<Q(1,J-2)
    # For a finite example with one repeated integer, weights below absorb exp(-t/2).
    weights=[Q(1,3),Q(1,5),Q(1,7)]
    radii=[Q(3,8),Q(7,12)]
    node=[0,1,1]
    for n in range(1,4):
        radius=sum(w*radii[i] for w,i in zip(weights[:n],node[:n]))
        maximum=max(abs(sum(w*radii[i]*sg[i] for w,i in zip(weights[:n],node[:n])))
                    for sg in product((-1,1),repeat=2))
        assert maximum==radius
    print('P05   37 partial tails and 3 repeated-coordinate prefix radii agree')

if __name__=='__main__':
    relative_sign()
    prefix_moments()
    odd_primes()
    precision_allocation()
    uniform_prefix()
