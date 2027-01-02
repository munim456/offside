"""The still pictures: who stands where, what they feel, and where the camera is. film.py draws them: -- team wide 1600 1000 200 0 OUT"""
import people
from stage import *
SKIN = 'young_lightskinned_male_diffuse'
def look(name, base, face, **o):
    """one person: a base body with their own face, hair and mood"""
    people.LOOKS[name] = dict(people.LOOKS[base], full=1, face=face, hair=None, **o); return joints_of(name)
A = dict(cut='fade', beard='stubble', tone=(.97, .3)); B = dict(cut='swept', beard='stubble', tone=(.86, .25)); C = dict(cut='curls', beard='stubble', tone=(.95, .2)); D = dict(cut='crop', beard='beard', tone=(.90, .3)); E = dict(cut='buzz', beard='beard', tone=(.97, .2))
def person(n, l, J, **o): return dict(n=n, l=l, **stand(J, **o))
REF = dict(cut='crop', beard='stubble', tone=(.93, .3), race={'caucasian': .6, 'african': .4}, skin=SKIN + '3', tn=(.86, .73, .64), features=dict(jaw=(.2, -.1, .1), levator06=(-.05, 0, .05)))
COOL, WARM = (.90, .95, 1), (1, .95, .90)
def lamps(v, key=(-2.6, -3.6, 3.4), k=150, fill=22): return [(v(*key), k, 1.6, WARM), (v(-3.2, 3.2, 3.6), 260, .7, COOL), (v(3.0, 3.0, 3.4), 230, .7, COOL), (v(3.2, -4, 1.8), fill, 2.5, COOL)]
def team():
    x, y = -13, -9; P = []; v = lambda a, b, c: (x + a, y + b, c)
    J = look('t1', 'c', 'laugh', **C, features=dict(jaw=(-.2, -.1, 0), levator06=(-.08, 0, 0))); P.append(person('striker', 't1', J, at=v(.02, 0, 0)[:2], yaw=186, lean=9, side=-7, look=v(-1.2, -3, 1.55), tilt=10, hands=dict(R=v(-.42, .27, 1.12), L=v(.52, .2, 1.30)), elbow=dict(R=(-.3, .6, -.6), L=(.6, .3, -.6)), feet=dict(L=v(.2, -.12, 0), R=v(-.14, .1, 0))))
    J = look('t2', 'a', 'laugh', **A); P.append(person('mate', 't2', J, at=v(-.50, .06, 0)[:2], yaw=214, lean=10, side=-13, look=v(.25, -1.6, 1.6), tilt=-12, size=1.02, hands=dict(L=v(.12, .20, 1.42), R=v(-.10, -.30, 1.24)), elbow=dict(L=(-.1, .5, .3), R=(-.5, -.5, -.6)), wrist=dict(R=((.9, .15, .35), (0, 1, 0)))))
    J = look('t3', 'b', 'shout', **dict(B, tone=(.62, .45)), eyes='green', features=dict(jaw=(.25, -.15, .15), levator06=(-.12, 0, .1), oris06=(0, 0, .05))); P.append(person('mate2', 't3', J, at=v(.50, .10, 0)[:2], yaw=158, lean=8, side=12, look=v(-1.0, -3, 1.75), tilt=9, size=1.03, hands=dict(R=v(-.02, .21, 1.40), L=v(.64, -.34, 1.90)), elbow=dict(R=(.1, .5, .2), L=(.9, -.3, -.3)), wrist=dict(L=((.1, -.2, 1), (-.6, -.7, 0)))))
    J = look('t4', 'a', 'shout', **dict(E, skin=SKIN + '3', race={'african': .5, 'caucasian': .3, 'asian': .2}), tn=(.72, .58, .5), features=dict(jaw=(.3, 0, .1), levator06=(.12, 0, 0))); P.append(person('mate3', 't4', J, at=v(.32, .46, 0)[:2], yaw=190, hip=1.12, lean=18, side=5, look=v(-.9, -3, 1.7), tilt=12, hands=dict(R=v(-.12, -.24, 1.28), L=v(.42, -.18, 1.32)), elbow=dict(R=(-.7, -.2, .2), L=(.7, -.2, .1)), wrist=dict(R=((-.5, -.3, -.7), (0, 1, .1)), L=((-.3, -.3, -.8), (0, 1, .1))), feet=dict(L=v(.4, .85, .35), R=v(.1, .9, .3))))
    J = look('t5', 'b', 'laugh', **dict(D, race={'asian': .8, 'caucasian': .2}), tn=(.88, .74, .62), features=dict(jaw=(.1, .1, -.1))); P.append(person('mate4', 't5', J, at=v(-.92, -.26, 0)[:2], yaw=236, lean=20, side=-8, look=v(.0, -.9, 1.60), tilt=-12, size=.97, hands=dict(L=v(-.34, .22, 1.36), R=v(-.50, -.24, 1.27)), wrist=dict(R=((.75, .1, .55), (0, 1, 0))), elbow=dict(L=(-.3, .7, 0), R=(-.5, -.6, -.7)), feet=dict(L=v(-.95, .02, 0), R=v(-1.32, -.3, 0))))
    return P, dict(at=v(-.95, -4.0, 1.36), to=v(-.57, 0, 1.45), lens=53, sharp=v(-.1, -.1, 1.6), f=1.5), 1.0, lamps(v)
def mouth(J, q, off): return np.array(q['p'][4]) * q['size'] + np.array(q['R'][4]) @ (np.array(off)) * q['size']
def whistle():
    x, y = -13, -9; v = lambda a, b, c: (x + a, y + b, c)
    J = look('r1', 'b', 'blow', **REF, gaze=(10, 3), curl=dict(L=26, R=58, thumb=-.7)); o = dict(at=v(0, 0, 0)[:2], yaw=186, lean=4, look=v(.75, -3, 1.74), tilt=-3)
    lips = np.array([0, people.parts('r1')[0]['teeth'][0][:, 1].max() + .006, people.parts('r1')[0]['teeth'][0][:, 2].mean() - .001]) - J[4]; q = stand(J, **o); F = np.array(q['R'][4]) @ ax(X, -8); m = mouth(J, q, lips); w = m + F @ np.array([0, .036, 0]); d = U(F @ np.array([-.52, .10, .85])); palm = U(F @ np.array([-.55, -.80, -.25]))
    P = [person('ref', 'r1', J, **o, hands=dict(R=tuple(w - d * .138 + F @ np.array([.012, .034, -.008]))), elbow=dict(R=(-.7, .1, -1)), wrist=dict(R=(d, palm)))]
    return P, dict(at=v(-.10, -1.75, 1.56), to=v(.03, 0, 1.57), lens=100, sharp=tuple(m + F @ np.array([0, .0, .05])), f=2.4), .1, [(v(-1.7, -2.0, 2.9), 48, 1.1, WARM), (v(-1.9, 1.8, 2.6), 90, .5, COOL), (v(1.8, 1.7, 2.5), 105, .5, COOL), (v(1.8, -2.2, 1.6), 9, 1.5, COOL)], dict(whistle=(m.tolist(), F.tolist()))
def argue():
    x, y = -20, -9; v = lambda a, b, c: (x + a, y + b, c); P = []
    J = look('p1', 'a', 'why', **dict(A, cut='curls'), curl=12, features=dict(jaw=(-.1, 0, 0))); P.append(person('striker', 'p1', J, at=v(-.36, .30, 0)[:2], yaw=212, lean=12, side=3, look=v(.46, -.32, 1.64), tilt=8, hands=dict(L=v(-.02, -.08, 1.10), R=v(-.52, -.16, 1.10)), elbow=dict(L=(.1, .6, -1), R=(-.2, .6, -1)), wrist=dict(L=((.62, -.75, .15), (-.2, -.1, 1)), R=((-.25, -.95, .15), (.2, -.1, 1)))))
    J = look('r2', 'b', 'calm', **REF, gaze=(-16, 2)); P.append(person('ref', 'r2', J, at=v(.50, -.08, 0)[:2], yaw=150, lean=-1, look=v(-.75, -1.05, 1.66), tilt=-3, size=1.02, hands=dict(R=v(.22, -.38, 1.14)), elbow=dict(R=(-.1, .2, -1)), wrist=dict(R=((-.1, -.15, 1), (-.8, .1, 0)))))
    return P, dict(at=v(.62, -3.7, 1.40), to=v(.50, 0, 1.36), lens=66, sharp=v(.1, .0, 1.6), f=1.6), .1, lamps(v, key=(1.6, -3.4, 3.4))
def make(name):
    r = globals()[name](); P, cam, cheer, L = r[:4]; return dict(t=[0, 0, 0], f=[P, P, P], cam=cam, cheer=cheer, lamps=L, **(r[4] if len(r) > 4 else {}))
