import math
P=[]
def a(x): P.append(x)
def spiral(cx,cy,n=30,k=.75,turn=.24,sq=.7):
    out=''
    for ph in (0,math.pi):
        pts=[(cx+(2+i*k)*math.cos(ph+i*turn), cy+(2+i*k)*math.sin(ph+i*turn)*sq) for i in range(n)]
        out+='M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)
    return out
W,H=560,600
a(f'<svg class="scene desk" id="desk" viewBox="0 0 {W} {H}" role="img" aria-label="A hand-drawn room at night: an arched window with curtains, a crescent moon and rooftops; a corkboard of project notes; a desk with a small telescope, a spinning qubit on a stack of books, a laptop drawing a star\'s light curve and a mug whose steam curls into a galaxy; and a ginger cat asleep on the rug under the desk.">')
a('<defs><filter id="rough2"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="2"/></filter>'
  '<pattern id="hx" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V5" style="stroke:var(--ink);stroke-width:.7;opacity:.4"/></pattern>'
  '<pattern id="hy" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(-30)"><path d="M0 0V9" style="stroke:var(--ink);stroke-width:.5;opacity:.12"/></pattern></defs>')
# wall texture + floor
a('<rect x="0" y="0" width="560" height="532" fill="url(#hy)" class="f" style="--dl:.1s"/>')
a('<g filter="url(#rough2)">')
a('<path class="i d" pathLength="1" style="--dl:.1s" d="M0 532H560M0 540H560"/>')
a('<path class="pp f" style="--dl:.3s" d="M0 532H560V540H0Z"/>')
# rug
a('<ellipse class="rug f" style="--dl:.5s" cx="270" cy="566" rx="230" ry="22"/><ellipse class="t d" pathLength="1" style="--dl:.5s" cx="270" cy="566" rx="230" ry="22"/><ellipse class="t d" pathLength="1" style="--dl:.6s" cx="270" cy="566" rx="200" ry="15" stroke-dasharray="4 5"/>')
# window
a('<path class="sky f" style="--dl:.4s" d="M180 240V112A90 90 0 0 1 360 112V240Z"/>')
a('<path class="roofs f" style="--dl:.9s" d="M180 240V214h18v-10l10-8l10 8v10h22v-18h26v-6h8v6h12v24h20l14-12l14 12h12v-16h30V240Z"/>')
a('<circle class="win2" cx="214" cy="220" r="2.4"/><circle class="win2" cx="262" cy="224" r="2.4" style="animation-delay:-1.4s"/><circle class="win2" cx="334" cy="230" r="2.4" style="animation-delay:-2.6s"/>')
a('<path class="gd f" style="--dl:.9s" d="M318 46A26 26 0 1 0 334 94A21 21 0 0 1 318 46Z"/><path class="i d" pathLength="1" style="--dl:.7s" d="M318 46A26 26 0 1 0 334 94A21 21 0 0 1 318 46Z"/><circle class="t f" style="--dl:1s" cx="306" cy="80" r="3"/><circle class="t f" style="--dl:1s" cx="312" cy="66" r="1.8"/><circle class="t f" style="--dl:1s" cx="318" cy="88" r="1.6"/>')
a('</g>')
stars=[(204,70,4),(232,104,3),(214,150,3),(294,154,4),(336,138,3),(250,48,2.5),(282,92,2.5),(346,186,2.5),(196,118,2)]
for k,(x,y,r) in enumerate(stars):
    a(f'<path class="t tw" style="animation-delay:{-k*.7:.1f}s" d="M{x-r} {y}h{2*r}M{x} {y-r}v{2*r}"/>')
a('<g class="shoot2"><path class="t" d="M196 54l40 16"/><circle class="ik" cx="238" cy="71" r="2"/></g>')
a('<g filter="url(#rough2)">')
a('<path class="i d" pathLength="1" style="--dl:.2s" d="M180 240V112A90 90 0 0 1 360 112V240ZM172 240V112A98 98 0 0 1 368 112V240M270 14V240M180 132H360"/>')
a('<path class="pp f" style="--dl:.5s" d="M160 240H380L386 252H154Z"/><path class="i d" pathLength="1" style="--dl:.4s" d="M160 240H380L386 252H154ZM154 252V258H386V252"/>')
# plant on sill
a('</g>')
# curtains
def curtain(x0,dirn):
    s=dirn
    rod=''
    d=(f'M{x0} 20C{x0+s*6} 60 {x0+s*2} 120 {x0+s*20} 176C{x0+s*10} 200 {x0+s*4} 230 {x0-s*6} 262H{x0-s*34}'
       f'C{x0-s*30} 220 {x0-s*36} 120 {x0-s*32} 20Z')
    folds=f'M{x0-s*10} 24C{x0-s*8} 80 {x0-s*6} 140 {x0+s*6} 180M{x0-s*20} 24C{x0-s*20} 100 {x0-s*18} 170 {x0-s*16} 258M{x0-s*8} 200C{x0-s*10} 220 {x0-s*14} 240 {x0-s*20} 260'
    tie=f'M{x0-s*30} 172C{x0-s*10} 182 {x0+s*10} 182 {x0+s*22} 170'
    return f'<g class="curtain" style="transform-origin:{x0-s*18}px 20px"><path class="cs" d="{d}" opacity=".85"/><path class="i" d="{d}"/><path class="t" d="{folds}"/><path class="i" d="{tie}" style="stroke:var(--clay)"/></g>'
a('<g class="f" style="--dl:.8s">'+curtain(168,1)+curtain(372,-1)+'</g>')
a('<g class="leaves" style="transform-origin:210px 220px"><path class="leaf" d="M210 220c-10-14-24-14-30-26c14-2 26 8 30 26z"/><path class="leaf" d="M210 220c2-20 14-30 26-32c-2 14-12 26-26 32z"/><path class="leaf" d="M210 220c-2-18 0-32 6-42c6 12 2 30-6 42z"/></g>')
a('<g filter="url(#rough2)"><path class="cs f" style="--dl:1s" d="M200 240l-4-20h28l-4 20z"/><path class="i d" pathLength="1" style="--dl:.9s" d="M200 240l-4-20h28l-4 20zM194 220h32"/></g>')
a('<g filter="url(#rough2)"><path class="i d" pathLength="1" style="--dl:.3s" d="M120 18H420"/><circle class="ik f" style="--dl:.6s" cx="118" cy="18" r="5"/><circle class="ik f" style="--dl:.6s" cx="422" cy="18" r="5"/></g>')
# corkboard
def doodle(kind,x,y):
    if kind=='dip': return f'<path class="t" d="M{x} {y}h10c3 0 3 8 6 8h4c3 0 3-8 6-8h8"/>'
    if kind=='gpt': return f'<path class="t" d="M{x} {y+6}h8M{x+12} {y+6}h6M{x+22} {y+6}h10M{x} {y+1}h14"/><circle class="cl" cx="{x+34}" cy="{y+6}" r="1.6"/>'
    if kind=='temp': return f'<path class="t" d="M{x+4} {y-6}v10"/><circle class="t" cx="{x+4}" cy="{y+7}" r="3"/><path class="t" d="M{x+12} {y+4}c6-8 12 4 18-4"/>'
    pts=[(x+16+(1+i*.45)*math.cos(i*.4), y+2+(1+i*.45)*math.sin(i*.4)*.7) for i in range(22)]
    return '<path class="t" d="M'+' L'.join(f'{p:.1f} {q:.1f}' for p,q in pts)+'"/>'
ox,oy=48,24
a(f'<g class="f" style="--dl:1.1s"><rect class="wood" x="{350+ox}" y="{32+oy}" width="150" height="122" rx="3"/><rect class="i" x="{350+ox}" y="{32+oy}" width="150" height="122" rx="3"/><rect class="cork" x="{358+ox}" y="{40+oy}" width="134" height="106"/><rect class="t" x="{358+ox}" y="{40+oy}" width="134" height="106"/>'
  f'<path class="t" d="M{366+ox} {60+oy}h2M{380+ox} {132+oy}h2M{484+ox} {58+oy}h2M{470+ox} {140+oy}h2M{420+ox} {90+oy}h2" opacity=".5"/><path class="t" d="M{425+ox} {32+oy}L{410+ox} {14+oy}L{440+ox} {32+oy}"/><circle class="ik" cx="{410+ox}" cy="{14+oy}" r="2.4"/></g>')
notes=[(362,48,'cs','QViT-Exo',-5,'dip'),(428,44,'bs','TinyGPT',4,'gpt'),(364,96,'pp','Qlimate',3,'temp'),(430,94,'cs','Galaxy',-4,'gal')]
for k,(x,y,c,t,r,dk) in enumerate(notes):
    x+=ox; y+=oy
    a(f'<g transform="rotate({r} {x+28} {y})"><g class="f" style="--dl:{1.4+k*.15:.2f}s"><g class="note" style="animation-delay:{-k*1.7:.1f}s"><path class="{c}" d="M{x} {y}h56v42l-8 6h-48z"/><path class="t" d="M{x} {y}h56v42l-8 6h-48zM{x+48} {y+48}l2-8l6 2"/><text class="tag" x="{x+4}" y="{y+18}">{t}</text>{doodle(dk,x+5,y+31)}</g></g><circle class="cl" cx="{x+28}" cy="{y+3}" r="3.4"/><circle cx="{x+27}" cy="{y+2}" r="1" fill="#fff" opacity=".7"/></g>')
a(f'<path class="redstr f" style="--dl:2s" d="M{390+ox} {51+oy}Q{423+ox} {64+oy} {456+ox} {47+oy}M{392+ox} {99+oy}Q{425+ox} {110+oy} {458+ox} {97+oy}"/>')
# desk
a('<g filter="url(#rough2)">')
a('<path class="woodd f" style="--dl:.4s" d="M24 400H530V414H24Z"/><path class="pp f" style="--dl:.4s" d="M40 414H514V438H40Z"/><path class="hxf f" style="--dl:.6s" d="M40 414H514V438H40Z"/>')
a('<path class="i d" pathLength="1" style="--dl:.2s" d="M24 400H530V414H24ZM40 414V438H514V414M216 418h110v16h-110zM60 438L64 540M48 438L52 540M494 438L490 540M506 438L502 540M48 438h12M494 438h12"/>')
a('<path class="t d" pathLength="1" style="--dl:.7s" d="M60 405c40-2 80 2 120 0M260 408c50 2 100-2 150 0M440 404c20 0 40 2 70 0"/><circle class="ik f" style="--dl:1s" cx="271" cy="426" r="3"/>')
# telescope (tabletop)
a('</g>')
import math as _m
_c,_s=_m.cos(_m.radians(35)),_m.sin(_m.radians(35))
def _pt(t,o=0): return (100+t*_c+o*_s, 322-t*_s+o*_c)
def _poly(pts): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in pts)+'Z'
def _rect(t0,t1,h,o=0): return _poly([_pt(t0,o-h),_pt(t1,o-h),_pt(t1,o+h),_pt(t0,o+h)])
a('<g filter="url(#rough2)"><path class="i d" pathLength="1" style="--dl:.6s" d="M100 340L72 400M100 340L128 400M100 340V400M86 372h28"/><path class="pp f" style="--dl:.8s" d="M92 330h16v12h-16z"/><path class="i d" pathLength="1" style="--dl:.7s" d="M92 330h16v12h-16zM108 336h6"/></g>')
a('<g class="scope" style="transform-origin:100px 332px">')
tube=_rect(-50,70,8); shade=_poly([_pt(-50,2),_pt(70,2),_pt(70,8),_pt(-50,8)]); dew=_rect(70,94,11); ep=_rect(-66,-50,4.5); fin=_rect(-6,26,3.5,-16)
a(f'<path class="pp" d="{tube}"/><path class="hxf" d="{shade}"/><path class="i" d="{tube}"/>')
a(f'<path class="pp" d="{dew}"/><path class="i" d="{dew}"/><path class="pp" d="{ep}"/><path class="i" d="{ep}"/>')
b1,b2=_pt(-10,-8),_pt(-10,8); b3,b4=_pt(12,-8),_pt(12,8)
a(f'<path class="i" d="M{b1[0]:.1f} {b1[1]:.1f}L{b2[0]:.1f} {b2[1]:.1f}M{b3[0]:.1f} {b3[1]:.1f}L{b4[0]:.1f} {b4[1]:.1f}"/>')
f1,f2=_pt(2,-8),_pt(2,-12.5); f3,f4=_pt(20,-8),_pt(20,-12.5)
a(f'<path class="pp" d="{fin}"/><path class="i" d="{fin}M{f1[0]:.1f} {f1[1]:.1f}L{f2[0]:.1f} {f2[1]:.1f}M{f3[0]:.1f} {f3[1]:.1f}L{f4[0]:.1f} {f4[1]:.1f}"/>')
lens=_pt(94,0)
a(f'<ellipse class="glass" cx="{lens[0]:.1f}" cy="{lens[1]:.1f}" rx="3" ry="10" transform="rotate(-35 {lens[0]:.1f} {lens[1]:.1f})"/>')
a('<circle class="pp" cx="100" cy="330" r="5"/><circle class="i" cx="100" cy="330" r="5"/>')
a('</g>')
# books + bloch
a('<g filter="url(#rough2)">')
for k,(x,y,w,c,t) in enumerate([(150,384,92,'cs','PyTorch'),(156,368,84,'pp','quantum'),(148,352,90,'gd','space')]):
    a(f'<path class="{c} f" style="--dl:{.9+k*.1:.1f}s" d="M{x} {y}h{w}v16h-{w}z"/><path class="i d" pathLength="1" style="--dl:{.7+k*.1:.1f}s" d="M{x} {y}h{w}v16h-{w}zM{x+8} {y}v16M{x+w-8} {y}v16"/><path class="t f" style="--dl:1.4s" d="M{x+16} {y+8}h{w-44}M{x+w-22} {y+5}v6" opacity=".55"/>')
a('<path class="cl f" style="--dl:1.3s" d="M226 352v22l4-4l4 4v-22"/>')
a('<path class="pp f" style="--dl:1s" d="M182 352h30l-4-8h-22z"/><path class="i d" pathLength="1" style="--dl:.9s" d="M182 352h30l-4-8h-22z"/>')
a('<circle class="glass f" style="--dl:1.1s" cx="197" cy="316" r="28"/><path class="i d" pathLength="1" style="--dl:.9s" d="M197 316m-28 0a28 28 0 1 0 56 0a28 28 0 1 0 -56 0"/>')
a('<ellipse class="t d" pathLength="1" style="--dl:1.1s" cx="197" cy="316" rx="28" ry="8"/><path class="dash d" pathLength="1" style="--dl:1.1s" d="M197 288V344"/><path class="hl f" style="--dl:1.3s" d="M180 296c4-6 10-9 16-10"/>')
a('<text class="ket f" style="--dl:1.5s" x="201" y="284">|0&gt;</text><text class="ket f" style="--dl:1.5s" x="201" y="356">|1&gt;</text>')
a('</g>')
a('<g class="bq3" style="transform-origin:197px 316px"><circle cx="197" cy="316" r="20" fill="none"/><path d="M197 316L213 302" style="stroke:var(--clay);stroke-width:2.2;stroke-linecap:round"/><circle class="cl" cx="213" cy="302" r="3.2"/></g>')
# laptop
a('<g filter="url(#rough2)">')
a('<path class="pp f" style="--dl:1s" d="M258 296H392L396 390H254Z"/><path class="screen f" style="--dl:1.2s" d="M266 304H384L387 380H263Z"/>')
a('<path class="i d" pathLength="1" style="--dl:.6s" d="M258 296H392L396 390H254ZM266 304H384L387 380H263ZM244 390H406L414 400H236Z"/>')
a('<path class="t d" pathLength="1" style="--dl:1s" d="M262 394H398M300 397h60"/><circle class="ik f" style="--dl:1.2s" cx="325" cy="300" r="1.4"/>')
a('<path class="t f" style="--dl:1.3s" d="M266 314H384" opacity=".5"/><circle class="cl f" style="--dl:1.3s" cx="272" cy="309" r="2"/><circle class="gd f" style="--dl:1.3s" cx="279" cy="309" r="2"/><circle class="bs f" style="--dl:1.3s" cx="286" cy="309" r="2"/>')
a('</g>')
code=[(0,30,'cl'),(1,46,'ink'),(1,22,'gd'),(2,38,'ink'),(2,16,'bsd'),(1,40,'ink'),(0,26,'cl'),(1,34,'ink')]
for k,(ind,w,c) in enumerate(code):
    y=322+k*6.6
    a(f'<text class="ln f" style="--dl:1.5s" x="269" y="{y+2.2:.1f}">{k+1}</text><rect class="code {c} f" style="--dl:{1.5+k*.05:.2f}s" x="{278+ind*6}" y="{y:.1f}" width="{w}" height="3" rx="1.5"/>')
a('<rect class="code ink typing" x="284" y="374.8" width="40" height="3" rx="1.5"/><rect class="cursor" x="284" y="373.6" width="1.6" height="5.4"/>')
a('<g class="f" style="--dl:1.6s"><rect class="panel" x="342" y="320" width="38" height="30" rx="2"/><path class="t" d="M346 324V346H377" opacity=".6"/><text class="ln" x="346" y="355">loss</text></g>')
a('<path class="loss" pathLength="1" d="M348 326C352 336 356 340 362 342C368 343 372 344 376 344"/>')
# cable
a('<path class="t d" pathLength="1" style="--dl:1.2s" d="M406 396C440 398 470 396 520 400C536 402 540 420 536 460C532 500 540 520 548 532"/>')
# printout
a('<g filter="url(#rough2)"><path class="pp f" style="--dl:1.6s" d="M392 400h30v62c0 18-18 24-30 12z"/><path class="i d" pathLength="1" style="--dl:1.4s" d="M392 400h30v62c0 18-18 24-30 12z"/><path class="t f" style="--dl:1.7s" d="M398 414h18M398 422h12M398 446h4c2 0 2 6 4 6h2c2 0 2-6 4-6h4"/></g>')
# mug
a('<g filter="url(#rough2)"><path class="cs f" style="--dl:1.2s" d="M436 356h40v40c0 4-4 4-8 4h-24c-4 0-8 0-8-4z"/><path class="hxf f" style="--dl:1.3s" d="M462 356h14v40c0 4-4 4-8 4h-6z"/>'
  '<path class="i d" pathLength="1" style="--dl:1s" d="M436 356h40v40c0 4-4 4-8 4h-24c-4 0-8 0-8-4zM476 366c14 0 14 22 0 22"/><ellipse class="t d" pathLength="1" style="--dl:1s" cx="456" cy="356" rx="20" ry="4"/><circle class="gd f" style="--dl:1.6s" cx="452" cy="378" r="6"/><circle class="t f" style="--dl:1.6s" cx="452" cy="378" r="6"/><ellipse class="t f" style="--dl:1.6s" cx="452" cy="378" rx="10" ry="2.4"/></g>')
a('<path class="steam f" style="--dl:1.8s" d="M448 348c-8-10 6-16 0-26c-5-8 2-14 8-18"/><path class="steam f" style="--dl:1.9s" d="M462 348c-6-8 4-12 0-20"/>')
a(f'<g class="gx2" style="transform-origin:462px 290px"><path class="steam gxl f" style="--dl:2s" d="{spiral(462,290)}"/><circle class="ik f" style="--dl:2s" cx="462" cy="290" r="2.6"/></g>')
# cat (from earlier, shifted onto rug)
cdx,cdy=10,14
a(f'<g class="f" style="--dl:1.8s" transform="translate({cdx} {cdy})">'
 '<path class="shadow" d="M70 520c0-6 50-8 112-6c20 1 24 6 0 8z"/>'
 '<g class="catbody"><path class="ginger" d="M96 514C88 488 108 470 138 470C166 470 186 488 184 514Z"/><path class="hxf" d="M150 474C172 480 186 494 184 514H150Z" opacity=".6"/><path class="i" d="M96 514C88 488 108 470 138 470C166 470 186 488 184 514"/><path class="t" d="M146 474c-4 7-4 12 0 17M160 478c-4 6-4 11 0 15M172 488c-3 5-3 9 0 12M128 472c-3 5-2 9 1 13"/></g>'
 '<g class="cathead"><path class="ginger" d="M78 514c-6-18 4-32 22-32c16 0 26 12 22 32z"/><path class="ginger" d="M84 490l-4-16l14 8zM106 484l8-12l4 16z"/><path class="cs" d="M84 486l-2-8l6 4zM110 482l3-6l2 7z"/><path class="i" d="M78 514c-6-18 4-32 22-32c16 0 26 12 22 32M84 490l-4-16l14 8M106 484l8-12l4 16"/><path class="t" d="M86 500c3 2 6 2 8 0M102 500c3 2 6 2 8 0M97 506l1 2l1-2M80 506h-10M80 509l-9 3M115 506h9M115 509l8 3"/></g>'
 '<g class="tail"><path class="i" d="M182 512c16 4 20-12 8-18"/></g>'
 '<path class="i" d="M100 514c4-4 10-4 14 0M120 514c4-4 10-4 14 0" /></g>')
a(f'<g class="zz" transform="translate({cdx} {cdy})"><text class="tag z1" x="124" y="462">z</text><text class="tag z2" x="134" y="450">z</text><text class="tag z3" x="146" y="436">Z</text></g>')
# labels with arrowheads
def arrow(d,tip,ang):
    x,y=tip; L=7
    a1=math.radians(ang+150); a2=math.radians(ang-150)
    return f'<path class="dash" d="{d}"/><path class="t" style="stroke:var(--clay)" d="M{x+L*math.cos(a1):.1f} {y+L*math.sin(a1):.1f}L{x} {y}L{x+L*math.cos(a2):.1f} {y+L*math.sin(a2):.1f}"/>'
a('<g class="f" style="--dl:2.2s">')
a('<text class="lbl" x="8" y="196">at night:</text><text class="lbl" x="8" y="220">planets,</text><text class="lbl" x="8" y="244">galaxies</text>'+arrow('M40 254C50 274 110 262 146 268',(146,268),8))
a('<text class="lbl" x="226" y="268">a qubit,</text><text class="lbl" x="226" y="290">Qiskit Advocate</text>')
a('<text class="lbl" x="476" y="248">steam,</text><text class="lbl" x="476" y="272">or a galaxy</text>')
a('<text class="lbl" x="414" y="208">current projects</text>')
a('<text class="lbl" x="226" y="482">the only one here</text><text class="lbl" x="226" y="506">who sleeps on time</text>'+arrow('M222 500C210 510 200 510 196 508',(196,508),170))
a('</g></svg>')
svg=''.join(P)
open('/home/user/arts/desk2.svg','w').write(svg)
